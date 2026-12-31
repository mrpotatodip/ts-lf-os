import { createHash } from "node:crypto";

const SLOT = /^(avatar|cover|background|logo|favicon)(?:_\d+)?$/;

const hashOf = (text: string) => createHash("sha256").update(text).digest("hex");

const uuidOf = (text: string) => {
  const hex = hashOf(text);
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join("-");
};

export const folderOf = (path: string) => path.slice(0, path.indexOf("/"));

function slotOf(path: string) {
  const file = path.slice(path.indexOf("/") + 1);
  const name = file.slice(`${folderOf(path)}-`.length).split(".")[0] ?? "";
  return SLOT.exec(name)?.[1] ?? "link";
}

// -----
// The name comes from the file's path and content, so a second run finds the
// copy it already made, and a changed file gets a new key. The part before
// the content hash finds the row that still shows the older copy.
// -----
export const lineOf = (stem: string) => stem.slice(0, stem.lastIndexOf("-"));

export const stemOf = (path: string, fingerprint: string) =>
  `${slotOf(path)}-${uuidOf(path)}-${hashOf(fingerprint).slice(0, 12)}`;

export const stemOfKey = (key: string) => key.slice(key.lastIndexOf("/") + 1, key.lastIndexOf("."));
