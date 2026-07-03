# AGENTS.md

## Project Overview
- AGENTS.md Bridge is a Node CLI plus static GitHub Pages demo.
- The project helps teams use one `AGENTS.md` file across coding agents and bridge it into `CLAUDE.md`.

## Setup Commands
- Install dependencies: `npm install`
- Run tests: `npm test`
- Run full checks: `npm run check`

## Code Style
- Use dependency-free JavaScript modules unless a dependency removes real complexity.
- Keep CLI output deterministic and script-friendly.
- Preserve managed blocks in user files instead of overwriting unrelated content.

## Testing Instructions
- Add `node:test` coverage for new CLI behavior.
- Run `npm run check` before committing.

## Security Notes
- Do not commit secrets, tokens, customer data, local machine paths, or generated private data.
- The public demo must run entirely in the browser and must not send pasted content anywhere.

## Release Instructions
- Publish source to GitHub.
- Serve the static demo from `docs/` through GitHub Pages.
