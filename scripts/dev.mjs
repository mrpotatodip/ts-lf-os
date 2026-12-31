#!/usr/bin/env node
// Starts the website, then the dashboard once the website listens. Both open
// the same local state under `.wrangler/`, and two that start at once can fail
// with SQLITE_BUSY.
import { spawn } from "node:child_process";
import { connect } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const WEBSITE_PORT = 3100;

const running = new Set();

// Each app gets its own process group, so stopping reaches the server pnpm
// started and not only pnpm.
const stop = (code) => {
  for (const child of running) process.kill(-child.pid, "SIGTERM");
  running.clear();
  process.exitCode = code;
};

const start = (app) => {
  const child = spawn("pnpm", ["--filter", app, "dev"], { stdio: ["ignore", "inherit", "inherit"], detached: true });
  running.add(child);
  child.on("exit", (code) => {
    running.delete(child);
    stop(code ?? 1);
  });
  return child;
};

const isListening = () =>
  new Promise((resolve) => {
    const socket = connect(WEBSITE_PORT, "localhost");
    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
  });

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop(0));

const website = start("website");
while (website.exitCode === null && !(await isListening())) await sleep(250);
if (website.exitCode === null) start("dashboard");
