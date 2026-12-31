import { getRouteApi } from "@tanstack/react-router";

import { SignUpScreenVerification } from "./sign-up-screen-verification";

const route = getRouteApi("/verify-email");

export function SignUpScreenVerifyEmail() {
  const { isVerified } = route.useLoaderData();
  return <SignUpScreenVerification isVerified={isVerified} />;
}
