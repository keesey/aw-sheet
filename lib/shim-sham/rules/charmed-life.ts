import { featLevel } from "@/lib/shim-sham/rules/feats";

/**
 * Charmed Life (Swashbuckler 2, taken at 8): reaction before rolling a saving throw for a
 * +2 circumstance bonus; on a success, gain panache until the end of your next turn.
 * @see https://2e.aonprd.com/Feats.aspx?ID=6138
 */
export const CHARMED_LIFE_LEVEL = featLevel("Charmed Life");
export const CHARMED_LIFE_BONUS = 2;

export function hasCharmedLife(level: number): boolean {
  return level >= CHARMED_LIFE_LEVEL;
}
