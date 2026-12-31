import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

import { onConnection } from "@repo/db";
import { AwsClient } from "aws4fetch";
import { z } from "zod";

import { copyImages, estimateImages, gcsBucket, r2Bucket } from "../index.ts";

const TOKEN_LASTS_MS = 30 * 60 * 1000;

const SettingsSchema = z.object({
  connectionString: z.string().min(1),
  firebaseBucket: z.string().min(1),
  r2AccountId: z.string().min(1),
  r2Bucket: z.string().min(1),
  r2AccessKeyId: z.string().min(1),
  r2SecretAccessKey: z.string().min(1),
});

const [mode, settingsFile] = process.argv.slice(2);
if ((mode !== "estimate" && mode !== "copy") || !settingsFile) {
  process.stderr.write("usage: pnpm --filter @repo/move images <estimate|copy> <settings.json>\n");
  process.exit(2);
}

const settings = SettingsSchema.parse(JSON.parse(await readFile(settingsFile, "utf8")));

let token = { value: "", readAt: 0 };
const accessToken = async () => {
  if (Date.now() - token.readAt > TOKEN_LASTS_MS) {
    const { stdout } = await promisify(execFile)("gcloud", ["auth", "print-access-token"]);
    token = { value: stdout.trim(), readAt: Date.now() };
  }
  return token.value;
};

const r2 = new AwsClient({
  accessKeyId: settings.r2AccessKeyId,
  secretAccessKey: settings.r2SecretAccessKey,
  service: "s3",
  region: "auto",
});

const source = gcsBucket(fetch, settings.firebaseBucket, accessToken);
const target = r2Bucket(
  (url, init) => r2.fetch(url, init),
  `https://${settings.r2AccountId}.r2.cloudflarestorage.com/${settings.r2Bucket}`,
);
const move = mode === "copy" ? copyImages : estimateImages;
const report = await move((run) => onConnection(settings.connectionString, run), source, target);
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
const leftOut = "failures" in report ? [report.failures, report.firebaseAddresses] : [];
process.exitCode = [report.missing, report.skipped, ...leftOut].some((list) => list.length > 0) ? 1 : 0;
