import { PageImageSchema } from "@repo/contracts";

const LYNKFIRE_LOGO = "/default/default-logo.png";

export const pageLogo = (isPro: boolean, ownLogo: string) =>
  isPro ? PageImageSchema.catch(LYNKFIRE_LOGO).parse(ownLogo) : LYNKFIRE_LOGO;
