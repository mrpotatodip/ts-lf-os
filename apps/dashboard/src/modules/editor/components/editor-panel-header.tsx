type EditorPanelHeaderProps = { title: string; subtitle: string };

export function EditorPanelHeader({ title, subtitle }: EditorPanelHeaderProps) {
  return (
    <header className="flex flex-col">
      <span className="text-xl font-bold tracking-wide text-gray-600">{title}</span>
      <span className="text-sm tracking-wider text-gray-500">{subtitle}</span>
    </header>
  );
}
