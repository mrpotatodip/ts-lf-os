import type { ReactNode } from "react";

type HomeButtonProps = { href: string; children: ReactNode; colors?: string };

export function HomeButton({ href, children, colors = "bg-black text-white" }: HomeButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-block rounded-full px-6 py-4 text-xl font-black tracking-wider ${colors}`}
    >
      <i>{children}</i>
    </a>
  );
}
