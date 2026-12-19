import { AON } from "@/lib/shim-sham/aon";

/**
 * Meyel's Melody (Pahtra 9): +2 status bonus to Performance; use Performance to
 * Create a Diversion, Demoralize, or Make an Impression; resting while listening
 * to music restores additional HP equal to your level.
 * @see https://2e.aonsrd.com/feats/337-meyels-melody
 */
export const MEYELS_MELODY_LEVEL = 9;
export const MEYELS_MELODY_URL = `${AON}/feats/337-meyels-melody`;
export const MEYELS_MELODY_PERFORMANCE_STATUS_BONUS = 2;

export function hasMeyelsMelody(level: number): boolean {
  return level >= MEYELS_MELODY_LEVEL;
}

/** Status bonus Meyel's Melody adds to a skill check at this level. */
export function meyelsMelodySkillStatusBonus(skillName: string, level: number): number {
  return skillName === "Performance" && hasMeyelsMelody(level)
    ? MEYELS_MELODY_PERFORMANCE_STATUS_BONUS
    : 0;
}

/** Extra HP regained from resting while listening to music. */
export function meyelsMelodyRestHealing(level: number, music: boolean): number {
  return music && hasMeyelsMelody(level) ? level : 0;
}
