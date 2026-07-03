# Research

Date: 2026-07-03

## Source Signal

- Repository: `anthropics/claude-code`
- Stars at research time: 135,546
- Top open enhancement request by positive reactions:
  - Issue: `#6235 Feature Request: Support AGENTS.md.`
  - URL: https://github.com/anthropics/claude-code/issues/6235
  - Total reactions: 5,591
  - Thumbs-up reactions: 4,305
  - Comments: 326

The issue asks Claude Code to support `AGENTS.md`, because Codex, Amp, Cursor,
and other tools were standardizing on a shared Markdown file for coding-agent
instructions.

## Supporting Standard

- Site: https://agents.md/
- Current positioning: AGENTS.md is a simple open format for guiding coding
  agents and is used by more than 60k open-source projects.
- Important behavior: nested `AGENTS.md` files can exist in subprojects; the
  closest file wins when instructions conflict.
- FAQ guidance: AGENTS.md has no required fields. It is standard Markdown.

## Product Decision

The highest-demand request is not a large application feature. It is an
interoperability gap: teams want one shared instruction file instead of copying
the same guidance into tool-specific files.

This project implements the useful bridge today:

- `find`: resolve nearest or all applicable `AGENTS.md` files.
- `validate`: check that the file contains practical agent guidance without
  pretending there is a strict schema.
- `sync-claude`: write a managed `@AGENTS.md` import block to `CLAUDE.md`.
- `pack`: create text or JSON context bundles for tools that do not discover
  files automatically.
- `docs/`: provide a browser demo on GitHub Pages.
