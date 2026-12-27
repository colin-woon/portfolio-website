# Portfolio Website

Source code for my personal portfolio and technical blog, deployed on GitHub Pages at https://colin-woon.github.io/portfolio-website/.

## Architecture

Content does not live hardcoded in this repo. At dev and build time, `scripts/sync-profile.mjs` reads [`colin-woon/profile.yaml`](https://github.com/colin-woon/colin-woon/blob/main/profile.yaml) and writes a gitignored `src/data/profile.generated.json`:

- **Local dev:** reads the sibling repo at `../colin-woon/profile.yaml` if present (or `PROFILE_YAML_PATH` when set).
- **CI / production:** fetches `profile.yaml` from `colin-woon/main`.
- **Visibility toggles:** Work experience, education, projects, and hackathons are filtered by `show_on_portfolio: true` in `profile.yaml`.

## What's Inside

- **Hero & ProfileCard:** Typing intro paired with an interactive `ProfileCard` (adapted from React Bits `ProfileCard-TS-TW`) with 5° pointer and mobile gyroscope tilt and brand-themed LinkedIn and GitHub links.
- **Expandable About Me:** Shows the first two paragraphs by default with a toggle to expand the full story.
- **Draggable Skills Loop:** Raw-logo `LogoLoop` marquee (adapted from React Bits `LogoLoop-TS-TW`) supporting hover pause and pointer/touch drag with inertia.
- **Bento Projects Grid:** Interlocking 12-column `MagicBento` layout (adapted from React Bits `MagicBento-TS-TW`) with pointer spotlight, border glow, click ripples, stack pills, and direct blog post links.
- **Markdown Tech Blog (`#/blog`):** Hash-routed posts loaded from `src/content/blog/*.md` with GitHub Flavored Markdown, `highlight.js` code blocks, and interactive Mermaid diagrams.
- **Kuala Lumpur Weather Bar:** Pulls daily forecasts from Malaysia's `data.gov.my` API using `Asia/Kuala_Lumpur` dates with a 10-minute `localStorage` cache.
- **Themes & Fixed Dock:** DaisyUI `luxury` (dark) and `caramellatte` (light) themes over an animated diagonal grid background (`SquaresBackground`), controlled from a fixed bottom `MenuDock`.

## Stack

- React 19, TypeScript, Vite 6
- Tailwind CSS v4, DaisyUI v5
- Motion (`motion`), `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js`, `mermaid`
- GitHub Actions → GitHub Pages (`gh-pages` branch)

## Local Development

```bash
git clone https://github.com/colin-woon/portfolio-website.git
cd portfolio-website
pnpm install
pnpm run dev
```

`pnpm run dev` and `pnpm run build` automatically run `node scripts/sync-profile.mjs` first. To override the profile source locally:

```bash
PROFILE_YAML_PATH=/path/to/profile.yaml pnpm run dev
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which syncs `profile.yaml`, builds with Vite, and publishes `dist/` to GitHub Pages. Merging changes to `profile.yaml` in [`colin-woon/colin-woon`](https://github.com/colin-woon/colin-woon) also triggers this workflow automatically via `workflow_dispatch`.
