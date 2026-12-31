import type { ReactNode } from "react";

const SOCIALS = [
  ["Twitter", "https://twitter.com/lynkfire"],
  ["Instagram", "https://www.instagram.com/lynk.fire"],
  ["Patreon", "https://www.patreon.com/lynkfire"],
  ["Discord", "https://discord.com/invite/QFHe6PPrfk"],
] as const;

type SharedAuthScreenProps = { children: ReactNode };

export function SharedAuthScreen({ children }: SharedAuthScreenProps) {
  return (
    <main className="container mx-auto flex min-h-screen items-center justify-center py-8">
      <div className="w-full max-w-xs">
        <div className="mb-8 flex justify-center">
          <img className="w-[20%]" src="/lynkfire-symbol-black.svg" alt="Lynkfire" />
        </div>
        {children}
        <nav className="mt-16 flex justify-between text-sm text-blue-400">
          {SOCIALS.map(([name, address]) => (
            <a key={name} href={address} target="_blank" rel="noreferrer">
              {name}
            </a>
          ))}
        </nav>
      </div>
    </main>
  );
}
