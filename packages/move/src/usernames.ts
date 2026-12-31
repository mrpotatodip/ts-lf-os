import { NewUsernameSchema } from "@repo/contracts";
import { z } from "zod";

const ResolutionsSchema = z.record(z.string(), z.string().nullable());

function readResolutions(text: string, sources: string[]) {
  const answers = ResolutionsSchema.parse(JSON.parse(text));
  for (const [source, name] of Object.entries(answers)) {
    if (!sources.includes(source)) throw new Error(`Resolution for "${source}", which is not in the export`);
    if (name !== null && NewUsernameSchema.safeParse(name).data !== name) {
      throw new Error(`Resolution "${name}" is not a Username a Page can take`);
    }
  }
  return new Map(Object.entries(answers));
}

const clashing = (group: [source: string, target: string][]) =>
  group.length > 1 && group.some(([source, target]) => source !== target);

export function planUsernames(sources: string[], resolutionsText: string) {
  const answers = readResolutions(resolutionsText, sources);
  const groups = new Map<string, [source: string, target: string][]>();
  const dropped: string[] = [];
  for (const source of sources) {
    const answer = answers.get(source);
    if (answer === null) {
      dropped.push(source);
      continue;
    }
    const target = answer ?? source;
    const key = target.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), [source, target]]);
  }
  // -----
  // Spellings that the current app already tells apart all move. A clash is one
  // that an answer would make.
  // -----
  const all = [...groups.values()];
  const moving = all.filter((group) => !clashing(group));
  return {
    targets: new Map(moving.flat()),
    sharingCapitals: new Set(moving.filter((group) => group.length > 1).flatMap((group) => group.map(([, to]) => to))),
    clashes: all.filter(clashing).map((group) => group.map(([source]) => source).toSorted()),
    dropped,
  };
}
