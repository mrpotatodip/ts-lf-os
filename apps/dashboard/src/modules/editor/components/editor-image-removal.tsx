type EditorImageRemovalProps = {
  image: string | undefined;
  site: string;
  isSaving: boolean;
  onRemove: () => void;
  onCancel: () => void;
};

export function EditorImageRemoval({ image, site, isSaving, onRemove, onCancel }: EditorImageRemovalProps) {
  if (!image) {
    return (
      <p className="error" role="alert">
        The item is no longer available
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p>
        <span className="text-xl font-bold tracking-wide text-gray-600">
          You are about to remove an image from a multi-image content
        </span>
        <br />
        <span className="text-sm tracking-wider text-gray-500">This image will be removed from the list</span>
      </p>
      <img src={new URL(image, site).href} alt="The one to remove" className="h-24 w-24 rounded-md object-cover" />
      <button type="button" className="button" disabled={isSaving} onClick={onRemove}>
        {isSaving ? "Removing ..." : "Remove"}
      </button>
      <button type="button" className="cancel" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}
