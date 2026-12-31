import type { HomeCard as Card } from "../utils/home-cards";

type HomeCardProps = { card: Card };

export function HomeCard({ card }: HomeCardProps) {
  return (
    <div className="relative [transition:opacity_1s_0.1s,scale_0.3s_0.1s] starting:opacity-0 hover:z-10 hover:scale-105">
      <a href={card.href} target="_blank" rel="noreferrer">
        <img src={card.image} alt={card.name || "Patreon membership tier"} className="h-auto w-[300px] rounded-2xl" />
        <span className="absolute bottom-6 left-4 rounded-full bg-black/50 px-3 py-2 text-xs font-semibold tracking-wider text-white md:text-lg">
          {card.name}
        </span>
      </a>
      <div className="pointer-events-none absolute top-4 w-full">
        <div className="mx-auto h-2 w-16 rounded bg-white" />
      </div>
    </div>
  );
}
