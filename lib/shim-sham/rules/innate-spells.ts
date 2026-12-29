import { proficiencyBonus, proficiencyRankAtLevel } from "@/lib/shim-sham/rules/proficiency";

/** Trained on gaining an innate spell; expert at 12. https://2e.aonsrd.com/rules/288-innate-spells */
const INNATE_SPELL_RANKS = [
  { level: 1, rank: "T" },
  { level: 12, rank: "E" },
] as const;

/** Haste and slow from Remix World's Rhythm are cast at 3rd rank. */
export const REMIX_SPELL_RANK = 3;

/** Innate spell DC = 10 + proficiency bonus + Charisma modifier. */
export function innateSpellDc(charismaModifier: number, level: number): number {
  const rank = proficiencyRankAtLevel(INNATE_SPELL_RANKS, level);
  return 10 + proficiencyBonus(rank, level) + charismaModifier;
}
