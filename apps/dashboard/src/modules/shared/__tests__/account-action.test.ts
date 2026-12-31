import { describe, expect, it } from "vitest";

import { accountActionTarget } from "../utils/account-action";

describe("a link from an old account email", () => {
  it.each([
    ["verifyEmail", "/verify-email"],
    ["resetPassword", "/forgot-password"],
    ["recoverEmail", "/"],
    ["", "/"],
  ])("with mode %s goes to %s", (mode, target) => {
    expect(accountActionTarget(mode)).toBe(target);
  });
});
