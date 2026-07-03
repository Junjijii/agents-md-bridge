# Project Status

## Overview
AGENTS.md Bridge is a small Node CLI and GitHub Pages demo that finds, validates,
packs, and bridges `AGENTS.md` instructions into `CLAUDE.md`.

## Current Version / State
- Version: 0.1.0
- State: Launched on GitHub and GitHub Pages

## Collaboration Status
- lead: Codex
- executor: Codex
- phase: completed
- handoff_ready: false
- next_owner:
- final_owner: Codex
- updated_at: 2026-07-03T12:55:00+09:00

## Recent Changes
| Date | Change | Owner |
|------|--------|-------|
| 2026-07-03 | Published repository and enabled GitHub Pages. | Codex |
| 2026-07-03 | Researched top GitHub enhancement request and started AGENTS.md Bridge. | Codex |

## Next Steps
- [x] Run tests and CLI checks
- [x] Create GitHub repository and push
- [x] Enable GitHub Pages for `docs/`

## Current Problems
None

## Handoff Notes
- from: Codex
- to:
- branch: main
- commit: d55ef8d plus final status/docs update
- summary: Built and launched AGENTS.md Bridge after researching the top GitHub enhancement request.
- tests: `npm test`, `npm run check`, local docs HTTP 200, GitHub Pages HTTP 200

## File Layout
- `bin/agentsmd.js`: CLI entrypoint
- `src/agentsmd.js`: Core discovery, validation, sync, and pack logic
- `test/agentsmd.test.js`: Node test coverage
- `docs/`: Static GitHub Pages demo
- `RESEARCH.md`: GitHub demand research

## Test Method
- `npm test`
- `npm run check`

## Deploy / Release Method
- Push `main` to GitHub.
- Configure GitHub Pages source to `main` branch `/docs`.
- Repository: https://github.com/Junjijii/agents-md-bridge
- Pages: https://junjijii.github.io/agents-md-bridge/
