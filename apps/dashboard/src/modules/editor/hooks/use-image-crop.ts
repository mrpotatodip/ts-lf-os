import { type SyntheticEvent, useRef, useState } from "react";
import { centerCrop, makeAspectCrop, type PercentCrop } from "react-image-crop";

import { cropFile, drawPreview } from "../utils/crop-file";

const NO_CROP: PercentCrop = { unit: "%", x: 0, y: 0, width: 0, height: 0 };

export function useImageCrop(aspect: number, onPick: (file: File) => void) {
  const [picked, setPicked] = useState<{ file: File; address: string } | null>(null);
  const [crop, setCrop] = useState(NO_CROP);
  const image = useRef<HTMLImageElement>(null);
  // -----
  // A crop would keep only the first frame of an animation.
  // -----
  const isStill = picked?.file.type !== "image/gif";

  const cancel = () => {
    if (picked) URL.revokeObjectURL(picked.address);
    setPicked(null);
    setCrop(NO_CROP);
  };

  return {
    picked,
    crop,
    image,
    isStill,
    setCrop,
    cancel,
    preview: (canvas: HTMLCanvasElement | null) => {
      if (canvas && image.current && crop.width > 0) drawPreview(canvas, image.current, crop);
    },
    choose: (file: File) => setPicked({ file, address: URL.createObjectURL(file) }),
    loaded: ({ currentTarget: { width, height } }: SyntheticEvent<HTMLImageElement>) => {
      const whole = makeAspectCrop({ unit: "%", width: 90 }, aspect, width, height);
      setCrop({ ...centerCrop(whole, width, height), unit: "%" });
    },
    confirm: async () => {
      if (!picked) return;
      const file = isStill && image.current ? await cropFile(image.current, crop, picked.file) : picked.file;
      cancel();
      onPick(file);
    },
  };
}
