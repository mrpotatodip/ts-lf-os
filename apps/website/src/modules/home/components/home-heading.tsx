import type { ReactNode } from "react";

type HomeHeadingProps = { children: ReactNode; level?: "h1" | "h2" };

export function HomeHeading({ children, level: Level = "h2" }: HomeHeadingProps) {
  return (
    <Level className="font-extrabold tracking-wide [&>span]:block [&>span]:text-2xl lg:[&>span]:text-3xl">
      {children}
    </Level>
  );
}
