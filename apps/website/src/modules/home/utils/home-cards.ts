import { PATREON_URL } from "./home-addresses";

export type HomeCard = { id: string; name: string; image: string; href: string };

const creator = (name: string, file: string): HomeCard => ({
  id: name,
  name: `@${name}`,
  image: `/website/featured/bg-${file}.jpg`,
  href: `/${name}`,
});

const tier = (id: string): HomeCard => ({
  id,
  name: "",
  image: `/website/featured/${id}.jpg`,
  href: `${PATREON_URL}/membership?view_as=patron`,
});

export const FEATURED_CARDS = [
  creator("joyhog", "joyhug"),
  creator("Witjk", "witjk"),
  creator("zigor", "zigor"),
  creator("vanta", "vanta"),
  creator("coolermint", "coolermint"),
  creator("Abalastegui", "abalastegui"),
  creator("renna", "renna"),
];

export const BRANDING_CARDS = [
  creator("ArtOfGriff", "artofgriff"),
  creator("MechNuggets", "mechnuggets"),
  creator("nanieko", "nanieko"),
  creator("alangnft", "alangnft"),
];

export const PATRON_CARDS = [
  creator("Grumpii", "grumpii"),
  creator("norcal_guy", "norcal_guy"),
  creator("ZuGo", "zugu"),
  creator("alemotion", "alemotion"),
];

export const TIER_CARDS = [tier("awesomeness"), tier("epic"), tier("free")];
