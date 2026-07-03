# AGENTS.md Bridge

AGENTS.md Bridge is a small zero-dependency CLI for projects that want one
portable instruction file across coding agents while still supporting tools that
expect `CLAUDE.md`.

It was built from a live GitHub demand signal: the top open enhancement request
in `anthropics/claude-code` asks for `AGENTS.md` support and had 5,591 reactions
when researched on 2026-07-03.

## Install From GitHub

```bash
npm install -g github:Junjijii/agents-md-bridge
```

For local development:

```bash
npm install
npm link
agentsmd validate .
```

## Commands

```bash
agentsmd find .
agentsmd find . --all
agentsmd validate .
agentsmd sync-claude .
agentsmd pack . --json
agentsmd init ./new-project
```

## What It Does

- Finds the nearest `AGENTS.md` by walking upward from the current directory.
- Lists nested `AGENTS.md` files in root-to-leaf precedence order.
- Validates practical sections such as setup, testing, style, and safety notes.
- Adds a managed `@AGENTS.md` import block to `CLAUDE.md`.
- Packs all applicable instruction files into text or JSON for agent context.

## Example

```bash
agentsmd sync-claude .
```

Creates or updates:

```markdown
<!-- agents-md-bridge:start -->
# Shared agent instructions
@AGENTS.md
<!-- agents-md-bridge:end -->
```

## Web Demo

The GitHub Pages demo lives at:

https://junjijii.github.io/agents-md-bridge/

It mirrors the validation, bridge, and pack output locally in the browser.

## Research

See `RESEARCH.md` for the GitHub issue signal and implementation choices.
