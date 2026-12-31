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
    <main className="auth">
      <img className="auth-symbol" src="/lynkfire-symbol-black.svg" alt="Lynkfire" />
      {children}
      <nav className="auth-socials">
        {SOCIALS.map(([name, address]) => (
          <a key={name} href={address} target="_blank" rel="noreferrer">
            {name}
          </a>
        ))}
      </nav>
    </main>
  );
}
