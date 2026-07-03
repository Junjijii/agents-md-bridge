#!/usr/bin/env node
import { runCli } from "../src/agentsmd.js";

runCli(process.argv.slice(2), {
  cwd: process.cwd(),
  stdout: process.stdout,
  stderr: process.stderr,
  exit: (code) => process.exit(code)
});
