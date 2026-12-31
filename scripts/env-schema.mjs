#!/usr/bin/env node
// node scripts/env-schema.mjs check <projectDir> | scan
// `check` validates a project's local env values against its `.env.schema` (varlock).
// `scan` fails when a staged file holds a sensitive value. Both are silent on success.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseEnv } from "node:util";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const varlock = path.join(repoRoot, "node_modules/.bin/varlock");
const git = (cwd, ...args) => spawnSync("git", args, { cwd, encoding: "utf8" }).stdout.trim();

// Comments and trailing commas are valid in wrangler.jsonc; the first replace keeps
// strings (their `//` is part of a URL).
const jsonc = (text) =>
  JSON.parse(
    text
      .replace(/("(?:[^"\\]|\\.)*")|\/\/.*$|\/\*[\s\S]*?\*\//gm, (_, string) => string ?? "")
      .replace(/,(\s*[}\]])/g, "$1"),
  );

export const schemaItems = (projectDir) => {
  const items = [];
  let comments = [];
  for (const line of fs.readFileSync(path.join(projectDir, ".env.schema"), "utf8").split("\n")) {
    if (line.startsWith("#")) {
      comments.push(line);
      continue;
    }
    const key = /^([A-Z][A-Z0-9_]*)=/.exec(line)?.[1];
    if (key) {
      const text = comments.join("\n");
      items.push({ key, optional: /@optional\b/.test(text), sensitive: /@sensitive\b/.test(text) });
    }
    comments = [];
  }
  return items;
};

// A file of this checkout, or failing that the same path in the main checkout (a worktree has none of its own).
const findFile = (projectDir, name) => {
  const here = path.resolve(projectDir);
  const top = git(here, "rev-parse", "--show-toplevel");
  const common = git(here, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const candidates = [path.join(here, name)];
  if (top && common) candidates.push(path.join(path.dirname(common), path.relative(top, here), name));
  return candidates.find((file) => fs.existsSync(file));
};

const readEnvFile = (projectDir, name) => {
  const file = findFile(projectDir, name);
  return file ? parseEnv(fs.readFileSync(file, "utf8")) : {};
};

export const localValues = (projectDir) => {
  const wrangler = path.join(projectDir, "wrangler.jsonc");
  if (!fs.existsSync(wrangler)) return readEnvFile(projectDir, ".env");
  const vars = jsonc(fs.readFileSync(wrangler, "utf8")).vars ?? {};
  const strings = Object.fromEntries(Object.entries(vars).filter(([, value]) => typeof value === "string"));
  return { ...strings, ...readEnvFile(projectDir, ".dev.vars") };
};

// varlock runs on a copy of the schema, so it reads only the values given here.
const runOnSchema = (projectDir, values, args, cwd) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "env-schema-"));
  try {
    fs.copyFileSync(path.join(projectDir, ".env.schema"), path.join(tmp, ".env.schema"));
    const result = spawnSync(varlock, [...args, "--path", `${tmp}/`], {
      cwd,
      encoding: "utf8",
      env: { PATH: process.env.PATH, ...values },
    });
    return {
      ok: result.status === 0,
      output: `${result.error?.message ?? ""}${result.stdout ?? ""}${result.stderr ?? ""}`,
    };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

export const checkValues = (projectDir, values) => runOnSchema(projectDir, values, ["load"]);

const valuesWithOverrides = (projectDir) => {
  const values = localValues(projectDir);
  for (const { key } of schemaItems(projectDir)) if (key in process.env) values[key] = process.env[key];
  return values;
};

const scanAll = () => {
  let failed = false;
  for (const parent of ["apps", "packages"]) {
    for (const name of fs.readdirSync(path.join(repoRoot, parent)).toSorted()) {
      const dir = path.join(repoRoot, parent, name);
      if (!fs.existsSync(path.join(dir, ".env.schema"))) continue;
      const values = valuesWithOverrides(dir);
      if (!schemaItems(dir).some(({ key, sensitive }) => sensitive && values[key])) continue;
      const result = runOnSchema(dir, values, ["scan", "--staged"], repoRoot);
      if (result.ok) continue;
      failed = true;
      console.error(`env-schema: staged files leak a value of ${parent}/${name}`);
      console.error(result.output);
    }
  }
  return !failed;
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, dir] = process.argv.slice(2);
  if (command === "scan" && !dir) process.exit(scanAll() ? 0 : 1);
  if (command !== "check" || !dir) {
    console.error("usage: node scripts/env-schema.mjs check <projectDir> | scan");
    process.exit(2);
  }
  // varlock rejects a schema with no keys: a project that reads no env var has nothing to check.
  if (schemaItems(dir).length === 0) process.exit(0);
  const values = valuesWithOverrides(dir);
  const result = checkValues(dir, values);
  if (!result.ok) {
    console.error(`env-schema: ${dir} is invalid`);
    console.error(result.output);
    process.exit(1);
  }
}
