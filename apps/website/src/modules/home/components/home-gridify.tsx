import { GRIDIFY_URL } from "../utils/home-addresses";
import { HomeButton } from "./home-button";
import { HomeHeading } from "./home-heading";
import { HomeLine } from "./home-line";

const SCREEN_UNDER_WHITE = `linear-gradient(to right, white 40%, rgba(255, 255, 255, 0.9) 60%, rgba(255, 255, 255, 0.1) 100%, transparent 100%), url('/gridify-screen.png')`;

export function HomeGridify() {
  return (
    <section
      className="relative rounded-2xl border-2 border-purple-600 bg-gray-100 bg-contain bg-right bg-no-repeat p-8"
      style={{ backgroundImage: SCREEN_UNDER_WHITE }}
    >
      <div className="w-full md:w-[60%]">
        <span className="font-bold tracking-wider">
          <small>Introducing our new product</small>
        </span>
        <HomeHeading>
          <HomeLine text="A New Way to Showcase Creativity" />
          <HomeLine text="Gridify" size="big" />
        </HomeHeading>
        <p className="mt-6 leading-7 font-extralight tracking-wider">
          Showcase your creativity, share your essentials, and keep everything in one place. Whether you're building a
          portfolio, a bio link, or an organizer, your grid makes it simple and stunning.
        </p>
        <p className="mt-6 mb-6 leading-7 font-extralight tracking-wider">Links, Portfolios, Creativity—Simplified.</p>
        <HomeButton href={GRIDIFY_URL} colors="bg-purple-600 text-white">
          Join Waitlist
        </HomeButton>
      </div>
    </section>
  );
}
