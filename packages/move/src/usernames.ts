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
  const all = [...groups.values()];
  return {
    targets: new Map(all.filter((group) => group.length === 1).flat()),
    clashes: all.filter((group) => group.length > 1).map((group) => group.map(([source]) => source).toSorted()),
    dropped,
  };
}
