import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { useState } from "react";

type PageCarouselProps = { images: string[]; alt: string; imageClassName: string };

export function PageCarousel({ images, alt, imageClassName }: PageCarouselProps) {
  const [autoplay] = useState(() => Autoplay({ delay: 5_000, stopOnInteraction: true }));
  const [viewport, carousel] = useEmblaCarousel({ align: "start", loop: true }, [autoplay]);

  return (
    <section
      aria-roledescription="carousel"
      className="relative h-full"
      onPointerEnter={autoplay.stop}
      onPointerLeave={autoplay.reset}
    >
      <div ref={viewport} className="h-full overflow-hidden">
        <div className="flex h-full">
          {images.map((image) => (
            <div key={image} className="h-full min-w-0 shrink-0 grow-0 basis-full">
              <img src={image} alt={alt} className={imageClassName} />
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => carousel?.scrollNext()}
        className="absolute left-2 top-5 z-20 flex h-6 w-6 cursor-pointer items-center justify-center rounded-xl bg-white/20 hover:bg-white/60"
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
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
        <span className="sr-only">Next slide</span>
      </button>
    </section>
  );
}
