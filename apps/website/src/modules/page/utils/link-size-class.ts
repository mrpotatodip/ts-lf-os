const HIDDEN_TEXT_ON_MOBILE =
  "[&_.boxLabel]:hidden md:[&_.boxLabel]:block [&_.boxDescription]:hidden md:[&_.boxDescription]:block";

const SIZE_CLASSES = new Map([
  [1, `w-[200px] h-[200px] md:w-[215px] md:h-[215px] ${HIDDEN_TEXT_ON_MOBILE}`],
  [2, "w-[415px] h-[200px] md:w-[460px] md:h-[215px]"],
  [3, "w-[415px] h-[200px] md:w-[705px] md:h-[215px]"],
  [4, "w-[415px] h-[200px] md:w-[950px] md:h-[215px]"],
  [12, `w-[200px] h-[410px] md:w-[215px] md:h-[460px] ${HIDDEN_TEXT_ON_MOBILE}`],
  [22, "w-[415px] h-[415px] md:w-[460px] md:h-[460px]"],
  [32, "w-[415px] h-[200px] md:w-[705px] md:h-[460px]"],
  [42, "w-[415px] h-[200px] md:w-[950px] md:h-[460px]"],
  [401, "w-[415px] h-[45px] md:w-[950px] md:h-[107.5px]"],
]);

export const linkSizeClass = (size: number) => SIZE_CLASSES.get(size);
