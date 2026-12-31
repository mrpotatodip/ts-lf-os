import ReactCrop from "react-image-crop";

import { DashboardIcon } from "#/modules/dashboard";

import { useImageCrop } from "../hooks";

type EditorImagePickerProps = { aspect: number; isSaving: boolean; onPick: (file: File) => void };

export function EditorImagePicker({ aspect, isSaving, onPick }: EditorImagePickerProps) {
  const { picked, crop, image, isStill, setCrop, cancel, preview, choose, loaded, confirm } = useImageCrop(
    aspect,
    onPick,
  );

  if (picked) {
    const shown = (
      <img ref={image} src={picked.address} alt="The one to upload" onLoad={loaded} className="max-w-full" />
    );
    return (
      <div className="flex flex-col items-center gap-3">
        {isStill ? (
          <ReactCrop crop={crop} aspect={aspect} onChange={(_, percent) => setCrop(percent)}>
            {shown}
          </ReactCrop>
        ) : (
          shown
        )}
        {isStill && crop.width > 0 ? (
          <canvas
            ref={preview}
            aria-label="Preview of the cropped picture"
            className="max-w-full rounded-xl shadow-lg"
          />
        ) : null}
        <button type="button" className="button" disabled={isSaving} onClick={confirm}>
          {isSaving ? "Uploading ..." : "Confirm and Upload"}
        </button>
        <button type="button" className="cancel" onClick={cancel}>
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <label className="flex cursor-pointer items-center gap-2 rounded-md bg-white px-8 py-3 text-purple-600 shadow-xl focus-within:ring-1 focus-within:ring-purple-600">
        <DashboardIcon name="upload" />
        {isSaving ? "Uploading ..." : "Upload Image"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="sr-only"
          disabled={isSaving}
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            event.target.value = "";
            if (file) choose(file);
          }}
        />
      </label>
      <p className="text-center text-xs text-gray-500">Please use file uploader below to upload image (2 MB)</p>
    </div>
  );
}
