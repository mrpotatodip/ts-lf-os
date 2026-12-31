export type SourceObject = {
  readonly path: string;
  readonly bytes: number;
  readonly contentType: string;
  readonly fingerprint: string;
};

export type ImageSource = {
  readonly bucket: string;
  readonly list: () => Promise<SourceObject[]>;
  readonly read: (path: string) => Promise<Uint8Array>;
};

export type ImageTarget = {
  readonly keys: () => Promise<string[]>;
  readonly put: (key: string, bytes: Uint8Array, contentType: string) => Promise<void>;
};
