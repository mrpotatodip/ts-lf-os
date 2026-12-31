type EditorImagePickerProps = {
  label: string;
  multiple?: boolean;
  isSaving: boolean;
  onPick: (files: File[]) => void;
};

export function EditorImagePicker({ label, multiple = false, isSaving, onPick }: EditorImagePickerProps) {
  return (
    <label className="editor-upload">
      {isSaving ? "Uploading ..." : `${label} (2 MB)`}
      <input
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        multiple={multiple}
        disabled={isSaving}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          if (files.length > 0) onPick(files);
        }}
      />
    </label>
  );
}
