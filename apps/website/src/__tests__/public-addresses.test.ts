import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { NewUsernameSchema } from "@repo/contracts";
import { describe, expect, it } from "vitest";

const entries = readdirSync(fileURLToPath(new URL("../../public", import.meta.url)), { withFileTypes: true });
const folders = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
const files = entries.filter((entry) => !entry.isDirectory()).map((entry) => entry.name);

describe("the website's public files", () => {
  it("keeps every folder's name out of the Usernames a creator may take", () => {
    expect(folders.filter((name) => NewUsernameSchema.safeParse(name).success)).toStrictEqual([]);
  });

  it("names every file at the top so no Username can match it", () => {
    expect(files.filter((name) => NewUsernameSchema.safeParse(name).success)).toStrictEqual([]);
  });
});
