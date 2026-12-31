import type { OwnPageListItem } from "@repo/contracts";

type EditorPageHeaderProps = {
  title: string;
  pages: OwnPageListItem[];
  page: OwnPageListItem | null | undefined;
  onPick: (pageId: string) => void;
};

export function EditorPageHeader({ title, pages, page, onPick }: EditorPageHeaderProps) {
  return (
    <header>
      <a href="/db">Dashboard</a>
      <h1>{title}</h1>
      {pages.length > 1 ? (
        <select aria-label="Page" value={page?.id} onChange={(event) => onPick(event.target.value)}>
          {pages.map((own) => (
            <option key={own.id} value={own.id}>
              {own.username}
            </option>
          ))}
        </select>
      ) : null}
    </header>
  );
}
