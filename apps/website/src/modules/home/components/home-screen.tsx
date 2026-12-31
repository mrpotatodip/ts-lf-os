import { SharedLogoMark } from "#/modules/shared";

import { PATREON_URL, SIGN_UP_URL } from "../utils/home-addresses";
import { BRANDING_CARDS, FEATURED_CARDS, PATRON_CARDS, TIER_CARDS } from "../utils/home-cards";
import { HomeButton } from "./home-button";
import { HomeCarousel } from "./home-carousel";
import { HomeFooter } from "./home-footer";
import { HomeGridify } from "./home-gridify";
import { HomeHeading } from "./home-heading";
import { HomeLine } from "./home-line";

const TEXT = "mt-6 leading-7 font-extralight tracking-wider";

export function HomeScreen() {
  return (
    <main className="m-auto max-w-[1000px] px-8 py-8 md:px-0">
      <SharedLogoMark className="mt-2 h-20 w-20 text-black" />

      <section className="mt-14 flex flex-col-reverse gap-8 md:flex-row md:justify-between">
        <div className="w-full md:w-[60%]">
          <HomeCarousel cards={FEATURED_CARDS} />
        </div>
        <div className="w-full md:w-[40%]">
          <HomeHeading level="h1">
            <span>
              <span className="font-thin tracking-wider">The</span>
            </span>
            <HomeLine text="Creative" size="big" />
            <span>
              <span className="font-thin tracking-wider">link in bio page</span>
            </span>
          </HomeHeading>
          <p className={`${TEXT} mb-6`}>Create and design your page with us, It's free!</p>
          <HomeButton href={SIGN_UP_URL}>Get Started</HomeButton>
        </div>
      </section>

      <section className="mt-14 flex flex-col gap-8 md:mt-22 md:flex-row">
        <div className="w-full md:w-[40%]">
          <HomeHeading>
            <HomeLine text="Your" />
            <HomeLine text="Branding" size="big" />
            <HomeLine text="and Identity" />
          </HomeHeading>
          <p className={`${TEXT} mb-6`}>Customize your page with your logo, favicon and link grids.</p>
          <HomeButton href={SIGN_UP_URL}>Create a Page</HomeButton>
        </div>
        <div className="w-full md:w-[60%]">
          <HomeCarousel cards={BRANDING_CARDS} />
        </div>
      </section>

      <section className="mt-14 rounded-2xl bg-gray-100 p-8 md:mt-22">
        <div className="w-full md:w-[60%]">
          <HomeHeading>
            <HomeLine text="Lynkfire" size="big" />
          </HomeHeading>
          <p className={TEXT}>
            We are a small team of 2 Developers and share both passion for arts and software development. Since day 1
            we're laser-focused to deliver creative freedom to our creators. That is and will always be the goal.
          </p>
          <p className={TEXT}>
            We are still on our early stage and so much things to learn and create. We're super excited for the future.
          </p>
          <p className={`${TEXT} mb-6`}>"Creator First"</p>
          <HomeButton href={SIGN_UP_URL} colors="bg-gray-400 text-black">
            Join our Community
          </HomeButton>
        </div>
      </section>

      <div className="mt-14 md:mt-22">
        <HomeGridify />
      </div>

      <section className="mt-14 flex flex-col-reverse gap-8 md:mt-22 md:flex-row">
        <div className="w-full md:w-[60%]">
          <HomeCarousel cards={PATRON_CARDS} />
        </div>
        <div className="w-full md:w-[40%]">
          <HomeHeading>
            <HomeLine text="Support us on" />
            <HomeLine text="Patreon" size="big" />
            <HomeLine text="in building our dream" />
          </HomeHeading>
          <p className={TEXT}>
            We aim to be the #1 link in bio for the creative community and we want you to be part of it. Support us on
            patreon and help us continue what we love doing the most.
          </p>
          <p className={TEXT}>As part of our patreon, you will unlock more custom features and options.</p>
          <p className={`${TEXT} mb-6`}>We're excited to have you on this adventure.</p>
          <HomeButton href={PATREON_URL}>Become a Patron</HomeButton>
        </div>
      </section>

      <section className="mt-14 flex flex-col-reverse gap-8 md:mt-22 md:flex-row">
        <div className="w-full md:w-[40%]">
          <HomeHeading>
            <HomeLine text="Check our" />
            <HomeLine text="Patreon" size="big" />
            <HomeLine text="membership tiers" />
          </HomeHeading>
          <p className={`${TEXT} mb-6`}>
            Your support will go a long way. Help us continue to build more cool features to improve the Lynkfire
            experience.
          </p>
          <HomeButton href={PATREON_URL}>Visit our Patreon</HomeButton>
        </div>
        <div className="w-full md:w-[60%]">
          <HomeCarousel cards={TIER_CARDS} />
        </div>
      </section>

      <section className="mt-14 mb-22 flex flex-col gap-8 md:mt-22 md:mb-40 md:flex-row">
        <div className="w-full md:w-[40%]">
          <div className="mb-6">
            <HomeHeading>
              <HomeLine text="our beautiful" />
              <HomeLine text="Sponsors" size="big" />
            </HomeHeading>
          </div>
          <HomeButton href={PATREON_URL}>Become one of them</HomeButton>
        </div>
        <div className="w-full md:w-[60%]">
          <HomeCarousel cards={PATRON_CARDS} />
        </div>
      </section>

      <HomeFooter />
    </main>
  );
}
