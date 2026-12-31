const FIREBASE = /firebasestorage|storage\.googleapis\.com|firebaseapp\.com|appspot\.com/;

const DOWNLOAD_PATHS = [
  { host: "firebasestorage.googleapis.com", path: /^\/v0\/b\/([^/]+)\/o\/(.+)$/ },
  { host: "storage.googleapis.com", path: /^\/([^/]+)\/(.+)$/ },
];

export const pointsAtFirebase = (address: string) => FIREBASE.test(address);

export function sourcePathOf(address: string, bucket: string): string | undefined {
  const url = URL.parse(address);
  if (!url) return undefined;
  const found = DOWNLOAD_PATHS.find(({ host }) => host === url.hostname)?.path.exec(url.pathname);
  if (!found || found[1] !== bucket) return undefined;
  return decodeURIComponent(found[2] ?? "");
}
