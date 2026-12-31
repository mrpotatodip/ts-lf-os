import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { useState } from "react";

import type { HomeCard as Card } from "../utils/home-cards";
import { HomeCard } from "./home-card";
import { HomeCarouselArrow } from "./home-carousel-arrow";

type HomeCarouselProps = { cards: Card[] };

export function HomeCarousel({ cards }: HomeCarouselProps) {
  const [autoplay] = useState(() => Autoplay({ delay: 3_000, stopOnInteraction: true }));
  const [viewport, carousel] = useEmblaCarousel({ align: "start", loop: true }, [autoplay]);

  return (
    <section aria-roledescription="carousel" className="relative w-full">
      <div ref={viewport} className="overflow-hidden">
        <div className="-ml-4 flex p-5">
          {cards.map((card) => (
            <div key={card.id} className="min-w-0 shrink-0 grow-0 basis-3/4 pl-4 sm:basis-1/2">
              <HomeCard card={card} />
            </div>
          ))}
        </div>
      </div>
      <HomeCarouselArrow
        label="Previous slide"
        path="M19 12H5M12 19l-7-7 7-7"
        side="left-5"
        onClick={() => carousel?.scrollPrev()}
      />
      <HomeCarouselArrow
        label="Next slide"
        path="M5 12h14M12 5l7 7-7 7"
        side="right-5"
        onClick={() => carousel?.scrollNext()}
      />
    </section>
  );
}
