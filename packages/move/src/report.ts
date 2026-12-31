type LinkPlace = { readonly username: string; readonly link: number };

export type DocumentNote = { readonly collection: string; readonly id: string; readonly reason: string };

export type PageImportReport = {
  pages: { total: number; created: number; updated: number; unchanged: number };
  accounts: { proChanged: number };
  inviteCodes: { created: number; updated: number; removed: number; unchanged: number };
  changedAddresses: (LinkPlace & { readonly from: string; readonly to: string })[];
  refusedAddresses: (LinkPlace & { readonly address: string })[];
  unofferedSizes: (LinkPlace & { readonly size: number })[];
  clashes: string[][];
  dropped: string[];
  failures: DocumentNote[];
  notices: DocumentNote[];
};

export const emptyReport = (total: number): PageImportReport => ({
  pages: { total, created: 0, updated: 0, unchanged: 0 },
  accounts: { proChanged: 0 },
  inviteCodes: { created: 0, updated: 0, removed: 0, unchanged: 0 },
  changedAddresses: [],
  refusedAddresses: [],
  unofferedSizes: [],
  clashes: [],
  dropped: [],
  failures: [],
  notices: [],
});
