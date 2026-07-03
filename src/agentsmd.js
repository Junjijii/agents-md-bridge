import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const START = "<!-- agents-md-bridge:start -->";
const END = "<!-- agents-md-bridge:end -->";

const RECOMMENDED_SECTIONS = [
  {
    code: "setup",
    label: "setup commands",
    patterns: [/setup/i, /install/i, /dev environment/i]
  },
  {
    code: "test",
    label: "testing instructions",
    patterns: [/test/i, /check/i, /ci/i]
  },
  {
    code: "style",
    label: "code style",
    patterns: [/style/i, /convention/i, /lint/i]
  },
  {
    code: "safety",
    label: "safety or security notes",
    patterns: [/security/i, /secret/i, /safe/i, /permission/i]
  }
];

export class AgentsMdError extends Error {
  constructor(message, code = "AGENTSMD_ERROR") {
    super(message);
    this.name = "AgentsMdError";
    this.code = code;
  }
}

export function resolveStart(startPath = process.cwd()) {
  const resolved = path.resolve(startPath);
  if (!fs.existsSync(resolved)) {
    return resolved;
  }
  const stat = fs.statSync(resolved);
  return stat.isDirectory() ? resolved : path.dirname(resolved);
}

export function findAgents(startPath = process.cwd()) {
  let dir = resolveStart(startPath);
  while (true) {
    const candidate = path.join(dir, "AGENTS.md");
    if (fs.existsSync(candidate)) {
      return candidate;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      return null;
    }
    dir = parent;
  }
}

export function listAgentsHierarchy(startPath = process.cwd()) {
  const startDir = resolveStart(startPath);
  const dirs = [];
  let dir = startDir;
  while (true) {
    dirs.push(dir);
    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }
  return dirs
    .reverse()
    .map((entry) => path.join(entry, "AGENTS.md"))
    .filter((candidate) => fs.existsSync(candidate));
}

export function parseHeadings(markdown) {
  return markdown
    .split(/\r?\n/)
    .map((line) => line.match(/^(#{1,6})\s+(.+?)\s*$/))
    .filter(Boolean)
    .map((match) => ({
      depth: match[1].length,
      title: match[2].trim()
    }));
}

export function analyzeAgentsContent(markdown) {
  const headings = parseHeadings(markdown);
  const normalized = `${headings.map((h) => h.title).join("\n")}\n${markdown}`;
  const coverage = RECOMMENDED_SECTIONS.map((section) => ({
    code: section.code,
    label: section.label,
    present: section.patterns.some((pattern) => pattern.test(normalized))
  }));

  return {
    bytes: Buffer.byteLength(markdown, "utf8"),
    lines: markdown.length === 0 ? 0 : markdown.split(/\r?\n/).length,
    headings,
    coverage
  };
}

export function validateProject(startPath = process.cwd()) {
  const agentsPath = findAgents(startPath);
  const issues = [];

  if (!agentsPath) {
    return {
      ok: false,
      status: "fail",
      agentsPath: null,
      root: resolveStart(startPath),
      issues: [
        {
          level: "error",
          code: "missing_agents_md",
          message: "No AGENTS.md found from this directory upward."
        }
      ],
      analysis: null
    };
  }

  const root = path.dirname(agentsPath);
  const content = fs.readFileSync(agentsPath, "utf8");
  const analysis = analyzeAgentsContent(content);

  if (analysis.bytes === 0) {
    issues.push({
      level: "error",
      code: "empty_agents_md",
      message: "AGENTS.md exists but is empty."
    });
  }

  if (analysis.headings.length === 0) {
    issues.push({
      level: "warning",
      code: "no_headings",
      message: "AGENTS.md has no Markdown headings; sections help agents scan it."
    });
  }

  for (const section of analysis.coverage.filter((item) => !item.present)) {
    issues.push({
      level: "warning",
      code: `missing_${section.code}`,
      message: `Consider adding ${section.label}.`
    });
  }

  const claudePath = path.join(root, "CLAUDE.md");
  if (fs.existsSync(claudePath)) {
    const claude = fs.readFileSync(claudePath, "utf8");
    if (!claude.includes("@AGENTS.md") && !claude.includes(START)) {
      issues.push({
        level: "warning",
        code: "claude_not_bridged",
        message: "CLAUDE.md exists but does not import AGENTS.md."
      });
    }
  }

  const ok = !issues.some((issue) => issue.level === "error");
  return {
    ok,
    status: ok && issues.length === 0 ? "pass" : ok ? "warn" : "fail",
    agentsPath,
    root,
    issues,
    analysis
  };
}

export function renderClaudeBridge(relativeAgentsPath = "AGENTS.md") {
  return `${START}
# Shared agent instructions
@${relativeAgentsPath}
${END}
`;
}

export function applyManagedBlock(existing, block) {
  if (existing.includes(START) && existing.includes(END)) {
    const before = existing.slice(0, existing.indexOf(START));
    const after = existing.slice(existing.indexOf(END) + END.length);
    return `${before}${block}${after.replace(/^\r?\n/, "")}`;
  }

  const spacer = existing.trim().length === 0 ? "" : "\n\n";
  return `${existing.replace(/\s*$/, "")}${spacer}${block}`;
}

export function syncClaude(startPath = process.cwd(), options = {}) {
  const agentsPath = findAgents(startPath);
  if (!agentsPath) {
    throw new AgentsMdError("No AGENTS.md found to bridge.", "missing_agents_md");
  }

  const root = path.dirname(agentsPath);
  const claudePath = path.join(root, "CLAUDE.md");
  const relativeAgents = path.relative(root, agentsPath) || "AGENTS.md";
  const bridge = renderClaudeBridge(relativeAgents);
  const existing = fs.existsSync(claudePath) ? fs.readFileSync(claudePath, "utf8") : "";
  const next = applyManagedBlock(existing, bridge);

  if (!options.dryRun) {
    fs.writeFileSync(claudePath, next, "utf8");
  }

  return {
    claudePath,
    agentsPath,
    changed: existing !== next,
    content: next
  };
}

export function createAgentsSkeleton(targetDir = process.cwd(), options = {}) {
  const dir = resolveStart(targetDir);
  fs.mkdirSync(dir, { recursive: true });
  const agentsPath = path.join(dir, "AGENTS.md");
  if (fs.existsSync(agentsPath) && !options.force) {
    throw new AgentsMdError("AGENTS.md already exists. Use --force to overwrite.", "agents_md_exists");
  }

  const body = `# AGENTS.md

## Project Overview
- Describe what this repository builds and who it serves.

## Setup Commands
- Install dependencies: \`npm install\`
- Run tests: \`npm test\`

## Code Style
- Keep changes scoped to the request.
- Prefer existing project patterns over new abstractions.

## Testing Instructions
- Run the smallest relevant test first.
- Run the full test suite before committing.

## Security Notes
- Do not commit secrets, tokens, or generated private data.
`;
  fs.writeFileSync(agentsPath, body, "utf8");
  return { agentsPath, content: body };
}

export function packContext(startPath = process.cwd()) {
  const files = listAgentsHierarchy(startPath).map((filePath) => ({
    path: filePath,
    relativePath: path.relative(resolveStart(startPath), filePath),
    content: fs.readFileSync(filePath, "utf8")
  }));

  return {
    generatedAt: new Date().toISOString(),
    startPath: resolveStart(startPath),
    nearest: findAgents(startPath),
    files
  };
}

function parseOptions(argv) {
  const positional = [];
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--all") {
      options.all = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--force") {
      options.force = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--version" || arg === "-v") {
      options.version = true;
    } else if (arg === "--out") {
      options.out = argv[index + 1];
      index += 1;
    } else if (arg.startsWith("--out=")) {
      options.out = arg.slice("--out=".length);
    } else {
      positional.push(arg);
    }
  }

  return { positional, options };
}

function writeJson(stdout, value) {
  stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function writeValidation(stdout, result) {
  stdout.write(`status: ${result.status}\n`);
  stdout.write(`agents: ${result.agentsPath || "not found"}\n`);
  for (const issue of result.issues) {
    stdout.write(`${issue.level}: ${issue.code} - ${issue.message}\n`);
  }
}

export function usage() {
  return `agentsmd - AGENTS.md bridge tooling

Usage:
  agentsmd find [path] [--all] [--json]
  agentsmd validate [path] [--json]
  agentsmd sync-claude [path] [--dry-run] [--json]
  agentsmd pack [path] [--out file] [--json]
  agentsmd init [path] [--force]

Commands:
  find          Print the nearest AGENTS.md, or all files in precedence order.
  validate      Check for AGENTS.md and practical guidance sections.
  sync-claude   Add a managed @AGENTS.md import block to CLAUDE.md.
  pack          Bundle all applicable AGENTS.md files for agent context.
  init          Scaffold a starter AGENTS.md.
`;
}

export function runCli(argv, io = {}) {
  const stdout = io.stdout || process.stdout;
  const stderr = io.stderr || process.stderr;
  const exit = io.exit || ((code) => process.exit(code));
  const cwd = io.cwd || process.cwd();
  const { positional, options } = parseOptions(argv);
  const command = positional[0] || "help";
  const target = positional[1] ? path.resolve(cwd, positional[1]) : cwd;

  try {
    if (options.help || command === "help") {
      stdout.write(usage());
      return exit(0);
    }

    if (options.version) {
      stdout.write("0.1.0\n");
      return exit(0);
    }

    if (command === "find") {
      const result = options.all ? listAgentsHierarchy(target) : findAgents(target);
      if (options.json) {
        writeJson(stdout, result);
      } else if (Array.isArray(result)) {
        stdout.write(result.length ? `${result.join(os.EOL)}${os.EOL}` : "");
      } else {
        stdout.write(result ? `${result}${os.EOL}` : "");
      }
      return exit(result && (!Array.isArray(result) || result.length > 0) ? 0 : 1);
    }

    if (command === "validate") {
      const result = validateProject(target);
      if (options.json) {
        writeJson(stdout, result);
      } else {
        writeValidation(stdout, result);
      }
      return exit(result.ok ? 0 : 1);
    }

    if (command === "sync-claude") {
      const result = syncClaude(target, options);
      if (options.json) {
        writeJson(stdout, result);
      } else if (options.dryRun) {
        stdout.write(result.content);
      } else {
        stdout.write(`${result.changed ? "updated" : "unchanged"}: ${result.claudePath}${os.EOL}`);
      }
      return exit(0);
    }

    if (command === "pack") {
      const result = packContext(target);
      const rendered = options.json
        ? JSON.stringify(result, null, 2)
        : result.files
            .map((file) => `# ${file.path}\n\n${file.content.trim()}\n`)
            .join("\n---\n\n");

      if (options.out) {
        fs.writeFileSync(path.resolve(cwd, options.out), `${rendered}\n`, "utf8");
        stdout.write(`wrote: ${path.resolve(cwd, options.out)}${os.EOL}`);
      } else {
        stdout.write(`${rendered}\n`);
      }
      return exit(result.files.length > 0 ? 0 : 1);
    }

    if (command === "init") {
      const result = createAgentsSkeleton(target, options);
      stdout.write(`created: ${result.agentsPath}${os.EOL}`);
      return exit(0);
    }

    stderr.write(`Unknown command: ${command}${os.EOL}${usage()}`);
    return exit(2);
  } catch (error) {
    if (options.json) {
      writeJson(stderr, {
        ok: false,
        code: error.code || "error",
        message: error.message
      });
    } else {
      stderr.write(`${error.message}${os.EOL}`);
    }
    return exit(1);
  }
}
