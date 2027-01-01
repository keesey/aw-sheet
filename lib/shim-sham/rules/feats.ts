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

/** @see https://2e.aonprd.com/Feats.aspx?ID=6167 */
export const TARGETING_FINISHER_LEVEL = featLevel("Targeting Finisher");

/** @see https://2e.aonprd.com/Feats.aspx?ID=6170 */
export const MOBILE_FINISHER_LEVEL = featLevel("Mobile Finisher");

/** @see https://2e.aonsrd.com/feats/338-remix-worlds-rhythm */
export const REMIX_WORLDS_RHYTHM_LEVEL = featLevel("Remix World's Rhythm");

/** @see https://2e.aonsrd.com/feats/2673-chat-help */
export const CHAT_HELP_LEVEL = featLevel("Chat, Help!");

/** @see https://2e.aonprd.com/Feats.aspx?ID=6512 */
export const TUMBLING_TEAMWORK_LEVEL = featLevel("Tumbling Teamwork");

/** @see https://2e.aonprd.com/Feats.aspx?ID=6174 */
export const PERFECT_FINISHER_LEVEL = featLevel("Perfect Finisher");

/** @see https://2e.aonsrd.com/feats/2669-aerobatics-mastery */
export const AEROBATICS_MASTERY_LEVEL = featLevel("Aerobatics Mastery");
/** Circumstance bonus to Acrobatics checks to Maneuver in Flight. */
export const AEROBATICS_MASTERY_BONUS = 2;

/** @see https://2e.aonsrd.com/feats/818-incredible-initiative */
export const INCREDIBLE_INITIATIVE_LEVEL = featLevel("Incredible Initiative");
/** Circumstance bonus to initiative rolls. */
export const INCREDIBLE_INITIATIVE_BONUS = 2;

/** @see https://2e.aonsrd.com/feats/806-fleet */
export const FLEET_LEVEL = featLevel("Fleet");
/** Untyped increase to land Speed, in feet. */
export const FLEET_SPEED_BONUS = 5;
