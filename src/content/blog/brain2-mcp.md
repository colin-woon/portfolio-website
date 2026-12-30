---
title: "How I Built a $0, 24/7 Private Memory Layer Across Every AI I Use"
subtitle: "A plain-markdown MCP filesystem on Cloudflare Workers, D1 FTS5, GitHub OAuth 2.0, and one-way Git commit backups."
date: "2026-12-30"
tags: ["MCP", "Cloudflare Workers", "D1 / SQLite", "OAuth 2.0", "System Design"]
repoUrl: "https://github.com/colin-woon/brain2"
---

Most developers I know pay for one AI plan at a time and switch between Claude, ChatGPT, Gemini, and IDE agents whenever a better model or cheaper tier comes out. Every switch leaves your context stuck in the old app.

I got tired of re-explaining my background, projects, and constraints from scratch every week. In December 2026, I built [brain2](https://github.com/colin-woon/brain2), a remote [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server on Cloudflare Workers. It turns a plain Markdown folder tree into one private memory shared by every AI client I use.

I set four hard constraints up front:

1. **$0/month for the memory layer.** No extra SaaS subscription, no VPS bill, and no laptop tunnel that dies when I close the lid.
2. **24/7 remote access.** Works on mobile and web clients, not just a local desktop IDE.
3. **Private by default.** GitHub OAuth 2.0 with a single-user allowlist.
4. **Plain Markdown I own.** Every edit mirrors as a readable Git commit to a private repository.

## How a request moves through brain2

Step through one live request captured from my MCP Inspector session: the initial unauthenticated `401` probe, the silent 440 ms GitHub OAuth bounce, D1 FTS5, and the async `waitUntil` GitHub mirror.

```diagram
id: brain2-flow
```

## Four trade-offs I made

### 1. Cloudflare D1 + async GitHub mirror (over GitHub-only, KV, or R2)

Writing straight to the GitHub Contents API on every tool call sounds simpler until you actually use it. There is no full-text search across fresh edits, and every write pays GitHub's round-trip latency and SHA-conflict handling up front.

Cloudflare KV has a different problem: eventual consistency (around 60 seconds globally) and a 1-write-per-second limit per key. If I tell Claude a fact and open ChatGPT ten seconds later, I want strong consistency. R2 has no querying or search for small text notes.

So D1 (SQLite) is the source of truth, and GitHub is a one-way backup mirror (`D1 → GitHub`).

- Tool calls write to D1 and return immediately. In my live MCP Inspector trace, `list_memories` took 404 ms end-to-end and `tools/list` took 49 ms.
- After the response returns, `ctx.waitUntil(syncFileSafely(...))` takes a per-path lock in D1, reads any queued `change_note` bullets, and pushes one Conventional Commit (`docs: update profile.md`) to my private `brain2-memory` repo.
- If GitHub returns a 500 or times out, D1 marks the row `sync_status = 'failed'`, and a 15-minute Cron Trigger (`syncAll`) retries it.

```diagram
id: brain2-timings
```

The catch is that edits made directly inside the backup GitHub repo never sync back. D1 overwrites them on the next write. I treat GitHub strictly as an audit log and cloneable backup, never as an editor.

### 2. Eight file verbs + FTS5 (over a 21-tool Vector/RAG database)

Plenty of Cloudflare memory MCP servers take the opposite route. `second-brain-cloudflare`, for example, exposes 21 specialized tools (`remember`, `recall`, `brief`, `link`, `set_status`, and more) backed by Vectorize embeddings and database rows.

I kept brain2 as plain storage plus keyword search:

| Tool | Purpose |
| --- | --- |
| `list_memories` | Lists saved paths, sizes, and timestamps under a prefix. AIs call this first. |
| `read_memory` | Reads one file or up to 20 at once, returning each file's `version`. |
| `write_memory` | Creates or replaces a file. |
| `edit_memory` | Replaces one exact passage (cheaper than rewriting whole files). |
| `append_memory` | Appends text on a new line. |
| `delete_memory` | Hard-deletes from D1 and queues a GitHub removal. |
| `search_memories` | SQLite FTS5 full-text search over paths and content with snippets. |
| `sync_backup` | Runs one manual backup pass or reports pending/failed sync counts. |

There are no embeddings, no background LLM fact-extractor, and no chunk store. Every write takes an `if_version` optimistic concurrency check. If two parallel calls race on the same file, D1 rejects the stale write and returns the current Markdown and version so the AI can merge and retry.

I ran into this guard in production when an agent sent two parallel `edit_memory` calls to `/health/fitness.md` at `if_version: 3`. The first bumped the file to version 4. The second got rejected with version 4's content and retried without losing a line.

### 3. GitHub OAuth 2.0 + hard allowlist (over a static Bearer token)

Static Bearer tokens (`Authorization: Bearer secret`) are fast to build, but remote mobile and web AI clients expect OAuth 2.0 discovery (`/.well-known/oauth-protected-resource`, `/register`, `/authorize`, `/token`).

Brain2 uses `@cloudflare/workers-oauth-provider` with GitHub OAuth (`scope: read:user`). One detail confused me until I traced it in DevTools: the Worker plays two OAuth roles at once.

1. It acts as the OAuth server for MCP clients, rendering my Cloudflare consent page at `/authorize` and storing AES-GCM encrypted session props in Cloudflare KV.
2. It acts as an OAuth client to GitHub, redirecting to `github.com/login/oauth/authorize` and exchanging the one-time `code` server-to-server to read the GitHub username.

OAuth only proves someone owns a real GitHub account (authentication). Every tool handler in `src/memory/tools.ts` checks `props?.login` against `ALLOWED_LOGIN` and rejects everyone else before touching D1 (authorization).

```diagram
id: brain2-guardrails
```

### 4. Folder-first conventions + topic-scoped `_skill.md`

An unstructured memory folder quickly turns into one bloated note or scattered files that AIs miss. Because brain2 is just a Markdown filesystem, I added two zero-code conventions:

- **Root `/_index.md` and `/profile.md`.** A leading underscore sorts `/_index.md` to the top of `list_memories` because ASCII `_` comes before lowercase `a–z`. It tells any AI client, including mobile apps with no local skills, to read `/profile.md` first and check for topic skills.
- **Co-located `_skill.md` files inside topic folders.** Instead of a separate `/skills/` directory, `/career/_skill.md` holds my career strategy rules and `/health/_skill.md` holds my fitness and nutrition coaching rules. When an AI enters `/career/` or `/health/`, it loads the domain rules from the same folder.

## Why not just use Google Drive?

Both ChatGPT and Claude's native Google Drive connectors support writing files now, and you can store plain `.md` files in a free 15 GB burner Gmail account. Here is why I still skipped Drive:

1. **Inconsistent cross-AI editing.** Claude's native Drive connector restricts modifying or moving arbitrary pre-existing files it did not create itself, which breaks shared editing across multiple AI apps. Running one remote MCP server gives me the exact same 8-tool contract and `_skill.md` rules across Claude, ChatGPT, Gemini, and IDE agents.
2. **Rough backend if self-wrapped.** Wrapping the Google Drive API in my own MCP server runs into Google OAuth Testing-mode refresh tokens expiring every 7 days without app verification, eventually consistent `fullText` search indexing after fresh writes, and full-file re-uploads for small text edits.
3. **Expiring revisions instead of Git history.** For non-Google files like `.md`, Drive caps revision history and drops older unpinned versions after 30 days, with no commit messages or `git diff`. Brain2 gives me a private Git repo I can `git clone` anytime.

If you want a zero-code mobile file browser and 15 GB of free storage for PDFs, screenshots, and voice memos, a burner Google Drive is the better choice. Brain2 is only for a programmable, Git-backed text filesystem.

## Limitations and free-tier numbers

- **Plain text only (max ~100 KB per file).** Path validation enforces lowercase `.md` paths (`[a-z0-9-_/.]`). There is no binary storage for screenshots, PDFs, or audio. Adding Cloudflare R2 (10 GB free, $0 egress) is straightforward later, though R2 requires a credit card on file to activate.
- **500 MB per-database D1 free cap.** Cloudflare's D1 free tier caps individual databases at 500 MB (5 GB total across up to 10 DBs), with 5M row reads/day and 100K row writes/day. As of late December 2026, my 30 Markdown files use ~120 KB (~0.02% of the cap). Even with FTS5 index overhead, that leaves room for tens of thousands of notes and matches GitHub's recommended `< 1 GB` repo size.
- **Keyword search, not semantic search.** FTS5 is fast and deterministic, but it will not match synonyms unless the words appear in the path, YAML frontmatter, or body. At 30–200 files, folder browsing plus FTS5 is enough; at thousands of unorganized notes, hybrid vector search would make more sense.
- **One commit per file change.** Rapid edits to the same file before a sync collapse into one commit, and GitHub Free has no commit-count limit on private repos, but bulk reorganizations still produce a chatty commit log.

## Where the code lives

Five files cover the request lifecycle:

- `src/index.ts` (65 lines): OAuth routing, server `INSTRUCTIONS`, `waitUntil` hook, and the 15-minute Cron handler.
- `src/github-handler.ts`: Consent page and GitHub OAuth redirect/callback flow.
- `src/memory/tools.ts`: `ALLOWED_LOGIN` guard and Zod schemas for all 8 tools.
- `src/memory/store.ts`: D1 queries, `if_version` optimistic locking, and FTS5 search.
- `src/memory/sync.ts`: Per-path D1 locks, `change_note` commit formatting, and GitHub Contents API mirroring.

Setup instructions and migrations are in the [brain2 repository](https://github.com/colin-woon/brain2).
