const sample = `# AGENTS.md

## Project Overview
- Build and maintain a small Node CLI.

## Setup Commands
- Install dependencies: \`npm install\`
- Run tests: \`npm test\`

## Code Style
- Use plain JavaScript modules.
- Keep commands deterministic and dependency-free.

## Testing Instructions
- Add node:test coverage for new behavior.
- Run \`npm run check\` before committing.

## Security Notes
- Do not commit secrets, tokens, or generated private data.
`;

const input = document.querySelector("#agentsInput");
const output = document.querySelector("#output");
const sampleButton = document.querySelector("#loadSample");
const modeButtons = [...document.querySelectorAll(".mode")];

let mode = "validate";

function headings(markdown) {
  return markdown
    .split(/\r?\n/)
    .filter((line) => /^#{1,6}\s+/.test(line))
    .map((line) => line.replace(/^#{1,6}\s+/, "").trim());
}

function coverage(markdown) {
  const text = markdown.toLowerCase();
  return [
    ["setup", /setup|install|dev environment/.test(text)],
    ["test", /test|check|ci/.test(text)],
    ["style", /style|convention|lint/.test(text)],
    ["safety", /security|secret|safe|permission/.test(text)]
  ];
}

function validate(markdown) {
  const foundHeadings = headings(markdown);
  const checks = coverage(markdown);
  const problems = [];

  if (markdown.trim().length === 0) {
    problems.push("error: AGENTS.md is empty");
  }
  if (foundHeadings.length === 0) {
    problems.push("warning: no Markdown headings found");
  }
  for (const [name, ok] of checks) {
    if (!ok) problems.push(`warning: missing ${name} guidance`);
  }

  return [
    `status: ${problems.some((item) => item.startsWith("error")) ? "fail" : problems.length ? "warn" : "pass"}`,
    `headings: ${foundHeadings.length ? foundHeadings.join(", ") : "none"}`,
    "",
    problems.length ? problems.join("\n") : "ready: AGENTS.md has practical agent guidance"
  ].join("\n");
}

function claudeBridge() {
  return `<!-- agents-md-bridge:start -->
# Shared agent instructions
@AGENTS.md
<!-- agents-md-bridge:end -->
`;
}

function pack(markdown) {
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      nearest: "AGENTS.md",
      files: [
        {
          path: "AGENTS.md",
          content: markdown
        }
      ]
    },
    null,
    2
  );
}

function render() {
  const markdown = input.value;
  output.textContent =
    mode === "claude" ? claudeBridge() : mode === "pack" ? pack(markdown) : validate(markdown);
}

sampleButton.addEventListener("click", () => {
  input.value = sample;
  render();
});

for (const button of modeButtons) {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    for (const current of modeButtons) current.classList.toggle("active", current === button);
    render();
  });
}

input.addEventListener("input", render);
input.value = sample;
render();
