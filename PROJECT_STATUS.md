# Project Status

## Overview
AGENTS.md Bridge is a small Node CLI and GitHub Pages demo that finds, validates,
packs, and bridges `AGENTS.md` instructions into `CLAUDE.md`.

## Current Version / State
- Version: 0.1.0
- State: Initial launch in progress

## Collaboration Status
- lead: Codex
- executor: Codex
- phase: implementation
- handoff_ready: false
- next_owner:
- final_owner: Codex
- updated_at: 2026-07-03T12:45:00+09:00

## Recent Changes
| Date | Change | Owner |
|------|--------|-------|
| 2026-07-03 | Researched top GitHub enhancement request and started AGENTS.md Bridge. | Codex |

## Next Steps
- [ ] Run tests and CLI checks
- [ ] Create GitHub repository and push
- [ ] Enable GitHub Pages for `docs/`

## Current Problems
None

## Handoff Notes
- from: Codex
- to:
- branch: main
- commit:
- summary: Initial AGENTS.md Bridge implementation in progress.
- tests:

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
