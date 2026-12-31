// -----
// The codes in the old emails cannot work here. Each mode goes to the screen
// that starts the same job again.
// -----
export const accountActionTarget = (mode: string) => {
  switch (mode) {
    case "verifyEmail":
      return "/verify-email";
    case "resetPassword":
      return "/forgot-password";
    default:
      return "/";
  }
};
