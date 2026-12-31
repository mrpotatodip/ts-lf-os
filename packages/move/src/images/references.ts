import { readAllLinkImages, readAllPageImages, type OnDb } from "@repo/db";

export type Rows = {
  readonly pages: Awaited<ReturnType<typeof readAllPageImages>>;
  readonly links: Awaited<ReturnType<typeof readAllLinkImages>>;
};

export type Reference = {
  readonly pageId: string;
  readonly username: string;
  readonly field: string;
  readonly address: string;
  readonly isImage: boolean;
};

export const readRows = (onDb: OnDb): Promise<Rows> =>
  onDb(async (db) => ({ pages: await readAllPageImages(db), links: await readAllLinkImages(db) }));

export function referencesOf({ pages, links }: Rows): Reference[] {
  const onPages = pages.flatMap(({ pageId, username, ...images }) =>
    [
      ...images.avatarImages.map((address) => ["avatar", address] as const),
      ...images.coverImages.map((address) => ["cover", address] as const),
      ["background", images.backgroundImage] as const,
      ["logo", images.logoImage] as const,
      ["favicon", images.faviconImage] as const,
    ].map(([field, address]) => ({ pageId, username, field, address, isImage: true })),
  );
  const onLinks = links.flatMap(({ pageId, username, position, image, images, url }) => {
    const link = `Link ${position + 1}`;
    return [
      ...[image, ...images].map((address) => ({ pageId, username, field: `${link} image`, address, isImage: true })),
      { pageId, username, field: `${link} address`, address: url, isImage: false },
    ];
  });
  return [...onPages, ...onLinks];
}
