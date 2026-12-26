---
title: "brain2: Building a Cross-AI Remote MCP Memory Server on Cloudflare Workers"
subtitle: "One plain-markdown second brain shared across Claude, ChatGPT, and Gemini — backed by Cloudflare D1 (SQLite FTS5), GitHub OAuth, and one-way Git commit backups."
date: "2026-12-21"
tags: ["MCP", "Cloudflare Workers", "D1 / SQLite", "TypeScript", "System Design"]
repoUrl: "https://github.com/colin-woon/brain2"
---

My second brain for every AI I use. **brain2** is a remote [MCP](https://modelcontextprotocol.io/) server on Cloudflare Workers that Claude, ChatGPT, Gemini, and any other MCP client can connect to. They all read and write the same set of markdown notes about me, so what I tell one AI, the others know too.

> Deliberately simple: plain markdown files + SQLite FTS5 full-text search instead of over-engineering with vector embeddings or background LLM extraction.

- **Plain markdown files**, addressed by path: `/profile.md`, `/people/sam.md`, `/projects/brain2.md`.
- **The AI decides** what to save and where. The server is simple storage plus search: no embeddings, no auto-categorizing.
- **Cloudflare D1** is the source of truth: strongly consistent, with full-text search (SQLite FTS5).
- **Every change is backed up** as a readable commit in a private GitHub repo.
- **Single user.** Sign-in is through GitHub OAuth, and only one GitHub login may use the tools.

## Architecture

```mermaid
flowchart LR
    subgraph Clients["AI clients"]
        C1[Claude]
        C2[ChatGPT]
        C3[Gemini / others]
    end

    subgraph Worker["Cloudflare Worker: brain2"]
        OAuth["OAuthProvider<br/>/authorize /token /register"]
        MCP["McpServer at /mcp<br/>memory tools + login allowlist"]
        Sync["Backup sync<br/>src/memory/sync.ts"]
        Cron(["Cron, every 15 min"])
    end

    GH["GitHub OAuth<br/>(sign-in only)"]
    KV[("KV: OAUTH_KV<br/>tokens, client approvals")]
    D1[("D1: brain2<br/>memories, FTS index,<br/>change notes, sync state")]
    Repo[("Private repo<br/>brain2-memory")]

    Clients -- "MCP over HTTP + OAuth token" --> OAuth
    OAuth --> MCP
    OAuth <--> GH
    OAuth <--> KV
    MCP <--> D1
    MCP -- "waitUntil after each change<br/>or sync_backup" --> Sync
    Cron --> Sync
    Sync <--> D1
    Sync -- "Contents API commits<br/>(fine-grained token)" --> Repo
```

The backup is a **one-way mirror** (`D1 → GitHub`). AIs never read from GitHub, and edits made directly in the backup repo are overwritten by D1.

### How a change flows

```mermaid
sequenceDiagram
    autonumber
    participant AI as AI client
    participant T as Memory tool
    participant D1 as D1
    participant S as Sync
    participant GH as brain2-memory repo

    AI->>T: edit_memory(path, old_str, new_str, if_version, change_note)
    T->>T: check login allowlist, path, change_note
    T->>D1: one batch: update the file if the version matches,<br/>save the change notes
    alt version changed since the AI read it
        D1-->>T: no row updated
        T-->>AI: conflict, with the current content and version
    else saved
        T-->>AI: Updated (now version N)
        T-)S: waitUntil: sync this path (after the response)
        S->>D1: take the path's sync lock
        S->>D1: read notes, then current content
        S->>GH: PUT contents: "docs: update <path>" + note bullets
        GH-->>S: new blob sha
        S->>D1: store sha, mark synced, clear those notes, release lock
    end
    Note over S,GH: If GitHub fails, the file is marked failed.<br/>The cron pass or sync_backup retries it.
```

Several quick edits to one file before a sync land in one commit, with one bullet per change.

### Sign-in

```mermaid
sequenceDiagram
    participant AI as AI client
    participant W as brain2 Worker
    participant GH as GitHub

    AI->>W: connect to /mcp (no token)
    W-->>AI: 401 + OAuth metadata
    AI->>W: /register, then /authorize
    W->>AI: approval page
    AI->>GH: sign in with GitHub (scope read:user)
    GH->>W: /callback with code
    W->>GH: exchange code, read the user's login
    W-->>AI: auth code, then /token gives an access token<br/>bound to MCP_RESOURCE, login stored in its props
    AI->>W: MCP calls with the token
```

Any GitHub user can finish sign-in, but every memory tool checks the login against `ALLOWED_LOGIN` in `src/memory/tools.ts` and refuses everyone else.

## Tools

| Tool | What it does |
| --- | --- |
| `list_memories` | Lists saved files (path, size, last update) under a prefix. AIs call it first. |
| `read_memory` | Reads one file or up to 20, with each file's `version`. |
| `write_memory` | Creates or replaces a whole file. |
| `edit_memory` | Replaces one exact passage in a file. |
| `append_memory` | Adds text to the end of a file. |
| `delete_memory` | Deletes a file. |
| `search_memories` | Full-text search over paths and content, with snippets. |
| `sync_backup` | Backs up pending changes now and reports the backup status. |

- Changes take `if_version` (the version the AI last read). If another AI changed the file since, the change is rejected and the current content comes back so the AI can merge and retry.
- Changes take a required `change_note`, such as `change age to 31`. It becomes a bullet in the backup commit.
- Errors come back as readable messages the AI can act on, not stack traces.
- On connect, the server sends instructions telling every client how to use the memory.

## Data model

```mermaid
erDiagram
    memories {
        TEXT path PK "e.g. /people/sam.md"
        TEXT content "markdown, up to ~100 KB"
        TEXT created_at
        TEXT updated_at
        INTEGER version "optimistic concurrency"
        TEXT synced_sha "GitHub blob sha"
        TEXT sync_status "pending, synced or failed"
        TEXT sync_attempted_at
    }
    memories_fts {
        TEXT path
        TEXT content "FTS5, kept in step by triggers"
    }
    change_notes {
        INTEGER id PK
        TEXT path
        TEXT note "one commit bullet"
        TEXT created_at
    }
    pending_deletes {
        TEXT path PK
        TEXT sha
        TEXT deleted_at
        TEXT attempted_at
    }
    sync_locks {
        TEXT path PK
        TEXT token
        INTEGER expires_at
    }
    memories ||--|| memories_fts : "indexed as"
    memories ||--o{ change_notes : "not yet committed"
    memories ||--o| sync_locks : "while syncing"
```

`pending_deletes` holds files deleted in D1 whose removal still has to reach GitHub.

## The backup repo

Each change becomes one commit in the private `brain2-memory` repo. The repo has the same file layout as the memory, minus the leading `/`. Commits read like this:

```text
docs: update people/sam.md

* add Sam's birthday
* change role to team lead
```

The subject is `docs: add`, `docs: update`, or `docs: remove` plus the path. Clone the repo to browse the history; local edits there are not synced back.

## How I structure my memory

brain2 enforces path rules but no folder layout or schema. Leaving everything unstructured tends to produce either one bloated note or scattered files that AIs miss, so I use a few lightweight conventions:

```text
/profile.md                        Entry point, AI rules, and an index of all files
/people/sam.md                     One small file per subject under shallow folders
/projects/brain2.md                Standalone project note
/projects/trip/handoff-2026-06.md  Subfolder for an ongoing, multi-session effort
/topics/cooking-overview.md        Short synthesis pointing to deeper notes
/topics/cooking-recipes.md         Heavier reference note, loaded only when needed
```

- **One root entry point (`/profile.md`) with a file index.** It holds baseline context, communication preferences, and a one-line summary of every other file.
- **Shallow domain folders and small single-subject files.** Keeps `read_memory` light on tokens, `edit_memory` targeted, and prefix listing or search scoped.
- **Short YAML frontmatter (`name` and `description`).** Gives FTS5 high-signal keywords to match before an AI even reads the body.
- **Overview + detail splits for dense topics.** Keeps large reference files out of context unless a conversation actually needs them.
- **Dated snapshots and handoffs.** Stops stale figures or plans from silently carrying across clients.

## Run your own

You need a Cloudflare account and a GitHub account:

```bash
npx wrangler kv namespace create OAUTH_KV
npx wrangler d1 create brain2

npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put COOKIE_ENCRYPTION_KEY
```

Set `MCP_RESOURCE`, `GITHUB_BACKUP_REPO` in `wrangler.jsonc`, and `ALLOWED_LOGIN` in `src/memory/tools.ts`, then deploy with `npx wrangler deploy`.
