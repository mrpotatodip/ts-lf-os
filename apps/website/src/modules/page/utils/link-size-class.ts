import type { Screen } from "@repo/contracts";

const HIDDEN_TEXT_ON_MOBILE =
  "[&_.boxLabel]:hidden md:[&_.boxLabel]:block [&_.boxDescription]:hidden md:[&_.boxDescription]:block";

const WITH_HIDDEN_TEXT = new Set([1, 12]);

const SIZE_CLASSES = new Map<number, Record<Screen, string>>([
  [
    1,
    { live: "w-[200px] h-[200px] md:w-[215px] md:h-[215px]", preview: "w-[150px] h-[150px] md:w-[120px] md:h-[120px]" },
  ],
  [
    2,
    { live: "w-[415px] h-[200px] md:w-[460px] md:h-[215px]", preview: "w-[320px] h-[150px] md:w-[250px] md:h-[120px]" },
  ],
  [
    3,
    { live: "w-[415px] h-[200px] md:w-[705px] md:h-[215px]", preview: "w-[320px] h-[150px] md:w-[380px] md:h-[120px]" },
  ],
  [
    4,
    { live: "w-[415px] h-[200px] md:w-[950px] md:h-[215px]", preview: "w-[320px] h-[150px] md:w-[510px] md:h-[120px]" },
  ],
  [
    12,
    { live: "w-[200px] h-[410px] md:w-[215px] md:h-[460px]", preview: "w-[150px] h-[300px] md:w-[120px] md:h-[250px]" },
  ],
  [
    22,
    { live: "w-[415px] h-[415px] md:w-[460px] md:h-[460px]", preview: "w-[320px] h-[150px] md:w-[250px] md:h-[250px]" },
  ],
  [
    32,
    { live: "w-[415px] h-[200px] md:w-[705px] md:h-[460px]", preview: "w-[320px] h-[320px] md:w-[380px] md:h-[250px]" },
  ],
  [
    42,
    { live: "w-[415px] h-[200px] md:w-[950px] md:h-[460px]", preview: "w-[320px] h-[150px] md:w-[510px] md:h-[250px]" },
  ],
  [
    401,
    { live: "w-[415px] h-[45px] md:w-[950px] md:h-[107.5px]", preview: "w-[320px] h-[70px] md:w-[510px] md:h-[55px]" },
  ],
]);

const TEXT_CLASSES = { live: "text-xl", preview: "text-xs" } satisfies Record<Screen, string>;

export const linkSizeClass = (size: number, screen: Screen) => {
  const classes = SIZE_CLASSES.get(size);
  if (!classes) return undefined;
  const hidden = WITH_HIDDEN_TEXT.has(size) ? HIDDEN_TEXT_ON_MOBILE : "";
  return `${classes[screen]} ${TEXT_CLASSES[screen]} ${hidden}`;
};
