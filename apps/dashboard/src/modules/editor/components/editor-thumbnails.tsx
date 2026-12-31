type EditorThumbnailsProps = {
  images: string[];
  site: string;
  isSaving: boolean;
  onRemove: (address: string) => void;
};

export function EditorThumbnails({ images, site, isSaving, onRemove }: EditorThumbnailsProps) {
  return (
    <ul className="editor-thumbnails">
      {images.map((address, index) => (
        <li key={address}>
          <img src={new URL(address, site).href} alt={`${index + 1}`} />
          <button
            type="button"
            aria-label={`Delete image ${index + 1}`}
            disabled={isSaving}
            onClick={() => window.confirm("Delete this image?") && onRemove(address)}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
