type DashboardPreviewProps = { address: string; version?: number | undefined };

export function DashboardPreview({ address, version = 0 }: DashboardPreviewProps) {
  return (
    <aside className="ml-2 flex flex-col items-start">
      <a href={address} target="_blank" rel="noreferrer" className="py-2 text-sm text-purple-600">
        Open preview
      </a>
      <iframe
        key={`${address}#${version}`}
        title="Preview of your Page"
        src={address}
        sandbox="allow-scripts allow-same-origin allow-popups"
        className="h-[calc(100vh-3rem)] w-[768px] shadow-xl"
      />
    </aside>
  );
}
