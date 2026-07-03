import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  analyzeAgentsContent,
  findAgents,
  listAgentsHierarchy,
  packContext,
  syncClaude,
  validateProject
} from "../src/agentsmd.js";

function tempProject() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "agents-md-bridge-"));
}

function write(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

test("findAgents returns the nearest AGENTS.md", () => {
  const root = tempProject();
  write(path.join(root, "AGENTS.md"), "# Root\n");
  write(path.join(root, "packages/app/AGENTS.md"), "# App\n");

  const found = findAgents(path.join(root, "packages/app/src"));
  assert.equal(found, path.join(root, "packages/app/AGENTS.md"));
});

test("listAgentsHierarchy returns root-to-leaf precedence", () => {
  const root = tempProject();
  write(path.join(root, "AGENTS.md"), "# Root\n");
  write(path.join(root, "packages/AGENTS.md"), "# Packages\n");
  write(path.join(root, "packages/app/AGENTS.md"), "# App\n");

  const files = listAgentsHierarchy(path.join(root, "packages/app/src"));
  assert.deepEqual(files, [
    path.join(root, "AGENTS.md"),
    path.join(root, "packages/AGENTS.md"),
    path.join(root, "packages/app/AGENTS.md")
  ]);
});

test("validateProject warns but passes for missing recommended sections", () => {
  const root = tempProject();
  write(path.join(root, "AGENTS.md"), "# AGENTS.md\n\n## Setup\n- npm install\n");

  const result = validateProject(root);
  assert.equal(result.ok, true);
  assert.equal(result.status, "warn");
  assert.equal(result.issues.some((issue) => issue.code === "missing_test"), true);
});

test("syncClaude writes a managed AGENTS.md import block", () => {
  const root = tempProject();
  write(path.join(root, "AGENTS.md"), "# AGENTS.md\n");
  write(path.join(root, "CLAUDE.md"), "# Claude-only notes\n");

  const result = syncClaude(root);
  const content = fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8");

  assert.equal(result.changed, true);
  assert.match(content, /# Claude-only notes/);
  assert.match(content, /@AGENTS\.md/);
  assert.match(content, /agents-md-bridge:start/);
});

test("packContext includes all applicable AGENTS.md files", () => {
  const root = tempProject();
  write(path.join(root, "AGENTS.md"), "# Root\n");
  write(path.join(root, "packages/app/AGENTS.md"), "# App\n");

  const packed = packContext(path.join(root, "packages/app"));
  assert.equal(packed.files.length, 2);
  assert.equal(packed.nearest, path.join(root, "packages/app/AGENTS.md"));
});

test("analyzeAgentsContent extracts headings and coverage", () => {
  const analysis = analyzeAgentsContent(`# AGENTS.md

## Setup Commands
- npm install

## Testing Instructions
- npm test
`);

  assert.equal(analysis.headings.length, 3);
  assert.equal(analysis.coverage.find((item) => item.code === "setup").present, true);
  assert.equal(analysis.coverage.find((item) => item.code === "test").present, true);
});
