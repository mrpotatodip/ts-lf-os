#!/usr/bin/env node
// Branch names are <project>/<type>/<kebab-description>, where <project> is a folder
// under apps/ or packages/, or `root`. Ported from ts-elise-lab.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const TYPES = ["feat", "fix", "chore", "docs", "refactor", "test", "ci", "hotfix", "research", "prototype"];
const git = (args) => spawnSync("git", args, { encoding: "utf8" }).stdout.trim();
const repoRoot = git(["rev-parse", "--show-toplevel"]);
const namesIn = (folder) => {
  const dir = path.join(repoRoot, folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name);
};
const scopes = [...namesIn("apps"), ...namesIn("packages"), "root"];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const name = process.env.BRANCH ?? git(["rev-parse", "--abbrev-ref", "HEAD"]);

if (!name || name === "HEAD" || name === "main") process.exit(0);

const fail = (message) => {
  console.error(`${message}
Use: <project>/<type>/<kebab-description>
Projects: ${scopes.join(", ")}
Types: ${TYPES.join(", ")}
Example: pos/feat/split-payment`);
  process.exit(1);
};

const [project, type, description, ...extra] = name.split("/");
if (extra.length || !project || !type || !description) fail(`Invalid branch name: ${name}`);
if (!scopes.includes(project)) fail(`Project does not exist: ${project}`);
if (!TYPES.includes(type)) fail(`Unknown type: ${type}`);
if (!slug.test(description)) {
  fail(`Invalid description: ${description}\nLowercase letters, digits and single hyphens only.`);
}
