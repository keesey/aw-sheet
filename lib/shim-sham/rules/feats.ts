import { PROGRESSION } from "@/lib/shim-sham/data/progression";

/**
 * Character level at which Shim Sham takes a feat, read from the progression table,
 * or Infinity if the feat isn't in the plan (so swapping a feat out removes its effects).
 */
export function featLevel(name: string): number {
  const entry = PROGRESSION.find((level) =>
    level.feats.some((feat) => feat.kind === "feat" && feat.name === name),
  );
  return entry?.level ?? Number.POSITIVE_INFINITY;
}

/** @see https://2e.aonprd.com/Feats.aspx?ID=6513 */
export const TUMBLING_THEFT_LEVEL = featLevel("Tumbling Theft");
/** Circumstance bonus to the Thievery check to Steal after a critical Tumble Through. */
export const TUMBLING_THEFT_STEAL_BONUS = 1;

/** @see https://2e.aonprd.com/Feats.aspx?ID=6315 */
export const SELFLESS_PARRY_LEVEL = featLevel("Selfless Parry");

/** @see https://2e.aonprd.com/Feats.aspx?ID=6487 */
export const INCREDIBLE_SCOUT_LEVEL = featLevel("Incredible Scout");

/** @see https://2e.aonprd.com/Feats.aspx?ID=6170 */
export const MOBILE_FINISHER_LEVEL = featLevel("Mobile Finisher");

/** @see https://2e.aonsrd.com/feats/331-predatory */
export const PREDATORY_CLAWS_LEVEL = featLevel("Predatory (Claws)");

/** @see https://2e.aonsrd.com/feats/2673-chat-help */
export const CHAT_HELP_LEVEL = featLevel("Chat, Help!");

/** @see https://2e.aonprd.com/Feats.aspx?ID=4811 */
export const DUELING_RIPOSTE_LEVEL = featLevel("Dueling Riposte");

/** @see https://2e.aonsrd.com/feats/818-incredible-initiative */
export const INCREDIBLE_INITIATIVE_LEVEL = featLevel("Incredible Initiative");
/** Circumstance bonus to initiative rolls. */
export const INCREDIBLE_INITIATIVE_BONUS = 2;
