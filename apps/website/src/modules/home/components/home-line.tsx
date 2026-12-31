type HomeLineProps = { text: string; size?: "small" | "big" };

export function HomeLine({ text, size = "small" }: HomeLineProps) {
  return (
    <span>
      {size === "big" ? (
        <span className="text-[min(4.5rem,15vw)] leading-none font-black tracking-wide">
          <i>{text}</i>
        </span>
      ) : (
        <span className="font-thin tracking-wider">
          <small>{text}</small>
        </span>
      )}
    </span>
  );
}
