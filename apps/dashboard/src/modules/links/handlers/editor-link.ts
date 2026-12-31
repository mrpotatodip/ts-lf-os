import type { CreateLinkBody } from "@repo/contracts";
import type { LinkChange } from "@repo/db";

const moment = (value: string | null | undefined) => {
  if (value === undefined) return undefined;
  return value === null ? null : new Date(value);
};

export const storedChange = ({ startsAt, endsAt, ...fields }: CreateLinkBody) => {
  // SAFETY: a parsed body holds no key with an `undefined` value, and `moment` adds none that drizzle would write.
  return { ...fields, startsAt: moment(startsAt), endsAt: moment(endsAt) } as LinkChange;
};
