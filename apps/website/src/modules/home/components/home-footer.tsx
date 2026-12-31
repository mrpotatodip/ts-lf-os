import { SharedLogoMark } from "#/modules/shared";

import { GRIDIFY_URL, PATREON_URL } from "../utils/home-addresses";

const FOOTER_LINKS = [
  { label: "Twitter", href: "https://twitter.com/lynkfire" },
  { label: "Instagram", href: "https://www.instagram.com/lynk.fire" },
  { label: "Patreon", href: PATREON_URL },
  { label: "Discord", href: "https://discord.com/invite/QFHe6PPrfk" },
  { label: "Gridify", href: GRIDIFY_URL },
  { label: "Request an Invite", href: "https://forms.gle/aK6Q4PuRbZBhLHFd9" },
];

export function HomeFooter() {
  return (
    <footer>
      <nav className="flex justify-center">
        <ul className="flex flex-col items-center gap-4 font-extralight md:flex-row md:gap-8">
          {FOOTER_LINKS.map((link) => (
            <li key={link.label} className="tracking-wider">
              <a href={link.href} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8 flex justify-center text-[#FF477E]">
        <SharedLogoMark className="mt-2 h-14 w-14" />
      </div>
    </footer>
  );
}
