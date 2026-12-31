type EditorPreviewProps = { address: string; version: number };

export function EditorPreview({ address, version }: EditorPreviewProps) {
  return (
    <aside className="editor-preview">
      <a href={address} target="_blank" rel="noreferrer">
        Open preview
      </a>
      <iframe
        key={`${address}#${version}`}
        title="Preview of your Page"
        src={address}
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    </aside>
  );
}
