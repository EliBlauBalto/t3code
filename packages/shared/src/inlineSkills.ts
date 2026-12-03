import type { ServerProviderSkill } from "@t3tools/contracts";
import { type FindMathRanges, matchSkillMentions } from "./composerInlineTokens.ts";

export type InlineSkill = Pick<ServerProviderSkill, "name" | "displayName">;

export function formatProviderSkillDisplayName(
  skill: Pick<ServerProviderSkill, "name"> & { readonly displayName?: string | null | undefined },
): string {
  return skill.displayName?.trim() || skill.name;
}

export function* matchInlineSkills<Skill extends InlineSkill>(
  text: string,
  skills: readonly Skill[],
  options?: { readonly findMath?: FindMathRanges },
) {
  const byName = new Map<string, Skill | undefined>();
  for (const { start, end, name } of matchSkillMentions(text, options)) {
    if (!byName.has(name)) {
      byName.set(
        name,
        skills.find((candidate) => candidate.name === name),
      );
    }
    const skill = byName.get(name);
    if (!skill) continue;
    yield { start, end, skill, rawText: `$${name}` };
  }
}
