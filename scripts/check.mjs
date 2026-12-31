#!/usr/bin/env node
// Runs every check the pre-commit hook and CI require, in order, and stops at the
// first failure with the tail of its output. One line per step on success.
import { spawnSync } from "node:child_process";

const STEPS = [
  ["format", ["pnpm", "-s", "format:check"]],
  ["lint", ["pnpm", "-s", "lint"]],
  ["standards", ["pnpm", "-s", "standards:check"]],
  ["typecheck", ["pnpm", "-s", "typecheck"]],
  ["test", ["pnpm", "-s", "test"]],
];
const TAIL = 40;

for (const [name, [command, ...args]] of STEPS) {
  const run = spawnSync(command, args, { encoding: "utf8" });
  if (run.status === 0) {
    console.log(`ok   ${name}`);
    continue;
  }
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`.trim().split("\n").slice(-TAIL).join("\n");
  console.error(`FAIL ${name}\n${output}`);
  if (name === "format") console.error("Run `pnpm format`, then check again.");
  process.exit(1);
}
