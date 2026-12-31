type HomeCarouselArrowProps = { label: string; path: string; side: string; onClick: () => void };

export function HomeCarouselArrow({ label, path, side, onClick }: HomeCarouselArrowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white hover:bg-gray-100 ${side}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d={path} />
      </svg>
      <span className="sr-only">{label}</span>
    </button>
  );
}
