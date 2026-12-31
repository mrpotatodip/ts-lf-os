export type ImageType = { readonly extension: string; readonly contentType: string };

const startsWith = (bytes: Uint8Array, signature: string, offset = 0) =>
  [...signature].every((letter, index) => bytes[offset + index] === letter.charCodeAt(0));

// -----
// The type comes from the file's first bytes only: a name or a header is
// whatever the sender says. SVG can run a script, so it is not accepted.
// -----
export const imageType = (bytes: Uint8Array): ImageType | undefined => {
  if (startsWith(bytes, "\x89PNG\r\n\x1a\n")) return { extension: "png", contentType: "image/png" };
  if (startsWith(bytes, "\xff\xd8\xff")) return { extension: "jpg", contentType: "image/jpeg" };
  if (startsWith(bytes, "GIF87a") || startsWith(bytes, "GIF89a")) return { extension: "gif", contentType: "image/gif" };
  if (startsWith(bytes, "RIFF") && startsWith(bytes, "WEBP", 8))
    return { extension: "webp", contentType: "image/webp" };
  return undefined;
};
