import { getRouteApi } from "@tanstack/react-router";

import { PasswordResetScreenForm } from "./password-reset-screen-form";

const route = getRouteApi("/verify-reset-password");

export function PasswordResetScreenChoose() {
  const { token } = route.useSearch();
  return <PasswordResetScreenForm token={token} />;
}
