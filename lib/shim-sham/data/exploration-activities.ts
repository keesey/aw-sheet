import type { SkillEntry } from "@/lib/types";
import { AON } from "@/lib/shim-sham/aon";
import { compareByName } from "@/lib/shim-sham/sort";
import { MEYELS_MELODY_LEVEL } from "@/lib/shim-sham/rules/meyels-melody";
import { CHAT_HELP_LEVEL } from "@/lib/shim-sham/rules/feats";

export type ExplorationActivity = {
  id: string;
  name: string;
  url: string;
  /** Skill name from the sheet, or "Perception" for the Perception modifier. */
  bonusSource?: string;
  /** Replaces bonusSource from this character level onward (e.g. a feat grants a better skill). */
  bonusSourceFromLevel?: { level: number; source: string };
  /** Short effect note shown beside the activity at this character level. */
  note?: (level: number) => string | undefined;
};

/**
 * Exploration activities Shim Sham can perform.
 * @see https://2e.aonsrd.com/rules/667-exploration-activities
 */
export const EXPLORATION_ACTIVITIES: readonly ExplorationActivity[] = [
  {
    id: "avoid-notice",
    name: "Avoid Notice",
    url: `${AON}/actions/32-avoid-notice`,
    bonusSource: "Stealth",
  },
  {
    id: "coerce",
    name: "Coerce",
    url: `${AON}/actions/84-coerce`,
    bonusSource: "Intimidation",
  },
  {
    id: "group-coercion",
    name: "Group Coercion",
    url: `${AON}/feats/811-group-coercion`,
    bonusSource: "Intimidation",
  },
  {
    id: "follow-the-expert",
    name: "Follow the Expert",
    url: `${AON}/actions/35-follow-the-expert`,
  },
  {
    id: "gather-information",
    name: "Gather Information",
    url: `${AON}/actions/81-gather-information`,
    bonusSource: "Diplomacy",
  },
  { id: "hustle", name: "Hustle", url: `${AON}/actions/36-hustle` },
  {
    id: "investigate",
    name: "Investigate",
    url: `${AON}/actions/39-investigate`,
  },
  {
    id: "livestream",
    name: "Livestream",
    url: `${AON}/actions/40-livestream`,
    note: (level) => (level >= CHAT_HELP_LEVEL ? "Enables Chat, Help!" : undefined),
  },
  {
    id: "make-an-impression",
    name: "Make an Impression",
    url: `${AON}/actions/82-make-an-impression`,
    bonusSource: "Diplomacy",
    bonusSourceFromLevel: { level: MEYELS_MELODY_LEVEL, source: "Performance" },
  },
  {
    id: "navigate",
    name: "Navigate",
    url: `${AON}/actions/93-navigate`,
    bonusSource: "Piloting",
  },
  {
    id: "plot-course",
    name: "Plot Course",
    url: `${AON}/actions/94-plot-course`,
    bonusSource: "Piloting",
  },
  { id: "recharge", name: "Recharge", url: `${AON}/actions/41-recharge` },
  {
    id: "scout",
    name: "Scout",
    url: `${AON}/actions/43-scout`,
    note: () => "Allies +1 initiative",
  },
  {
    id: "search",
    name: "Search",
    url: `${AON}/actions/44-search`,
    bonusSource: "Perception",
  },
  {
    id: "squeeze",
    name: "Squeeze",
    url: `${AON}/actions/60-squeeze`,
    bonusSource: "Acrobatics",
  },
];

/** Skill name (or "Perception") the activity rolls at this character level. */
export function explorationActivityBonusSource(
  activity: ExplorationActivity,
  level: number,
): string | undefined {
  const override = activity.bonusSourceFromLevel;
  if (override && level >= override.level) {
    return override.source;
  }
  return activity.bonusSource;
}

export function explorationActivityBonus(
  activity: ExplorationActivity,
  level: number,
  skills: SkillEntry[],
  perception: number,
): number | undefined {
  const source = explorationActivityBonusSource(activity, level);
  if (!source) {
    return undefined;
  }
  if (source === "Perception") {
    return perception;
  }
  return skills.find((entry) => entry.name === source)?.bonus;
}

export function orderedExplorationActivities(
  activities: readonly ExplorationActivity[],
): ExplorationActivity[] {
  return [...activities].sort(compareByName);
}
