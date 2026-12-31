import { useNow } from "../hooks/use-now";
import { countDown } from "../utils/count-down";

type PageLinkCountdownProps = { endsAt: string; loadedAt: string };

export function PageLinkCountdown({ endsAt, loadedAt }: PageLinkCountdownProps) {
  const now = useNow(Date.parse(loadedAt));
  const left = countDown(Date.parse(endsAt), now);

  return (
    <div className="mt-2 mb-1">
      <span className="scroll-m-20 rounded-sm bg-[#F6A4C8]/80 px-2 py-1.5 text-[95%] leading-normal tracking-wide text-white">
        {left ? (
          left.map(([unit, amount]) => (
            <span key={unit} className="mr-[0.25em] last:mr-0">
              <b className="font-extrabold">{amount}</b>
              <span className="font-extralight">{unit}</span>
            </span>
          ))
        ) : (
          <span>ENDED</span>
        )}
      </span>
    </div>
  );
}
