import type { RuntimeState, SaveId } from "@/lib/types";
import {
  adjustConditionValue,
  formatActiveCondition,
  getActiveCondition,
} from "@/lib/shim-sham/rules/conditions";
import type { SheetPatch } from "@/lib/shim-sham/rules/patch";
import { DEGREES_OF_SUCCESS, type DegreeOfSuccess } from "@/lib/shim-sham/rules/strike-roll";
import { rollD20 } from "@/lib/shim-sham/sheet/roll";

/** Reflex: a success is a critical success. @see https://2e.aonprd.com/Classes.aspx?ID=63 */
export const CONFIDENT_EVASION_LEVEL = 7;
/** Reflex: a critical failure is a failure. */
export const ASSURED_EVASION_LEVEL = 13;

export const GAINED_PANACHE_EFFECT = "Gained panache";

export type SaveOutcome = {
  degree: DegreeOfSuccess;
  /** What the result did, for display and the session log. */
  effects: string[];
  /** Sheet changes that apply those effects. */
  patch: SheetPatch;
  /** Meyel's Chosen Pahtra replaces this result with a new roll. */
  rerolls?: boolean;
};

export type SaveRollResult = {
  kind: "save";
  saveId: SaveId;
  label: string;
  d20: number;
  bonus: number;
  total: number;
  /** Rolled with Charmed Life (bonus already includes its +2). */
  charmedLife?: boolean;
  /** Retch: a success reduces sickened. */
  reducesSickened?: boolean;
  /** This is the reroll from Meyel's Chosen Pahtra. */
  meyelReroll?: boolean;
  /** Set once the degree of success is chosen. */
  outcome?: SaveOutcome;
};

/** First step of a save: the roll alone. */
export function rollSave(
  saveId: SaveId,
  label: string,
  bonus: number,
  options: { charmedLife?: boolean; reducesSickened?: boolean; meyelReroll?: boolean } = {},
): SaveRollResult {
  const d20 = rollD20();
  return {
    kind: "save",
    saveId,
    label,
    d20,
    bonus,
    total: d20 + bonus,
    ...(options.charmedLife ? { charmedLife: true } : {}),
    ...(options.reducesSickened ? { reducesSickened: true } : {}),
    ...(options.meyelReroll ? { meyelReroll: true } : {}),
  };
}

/** Results the save can have, leaving out any that a class feature turns into another. */
export function saveDegreeOptions(saveId: SaveId, level: number): typeof DEGREES_OF_SUCCESS {
  if (saveId !== "reflex") return DEGREES_OF_SUCCESS;
  return DEGREES_OF_SUCCESS.filter(
    ({ id }) =>
      !(id === "success" && level >= CONFIDENT_EVASION_LEVEL) &&
      !(id === "critical-failure" && level >= ASSURED_EVASION_LEVEL),
  );
}

/** Second step of a save: the effects of the chosen degree of success. */
export function resolveSaveOutcome(
  save: SaveRollResult,
  degree: DegreeOfSuccess,
  runtime: Pick<RuntimeState, "conditions" | "encounter" | "meyelRerollUsed">,
): SaveOutcome {
  // First critical failure each day: the reroll replaces it, so nothing else applies.
  if (degree === "critical-failure" && !runtime.meyelRerollUsed && !save.meyelReroll) {
    return {
      degree,
      effects: ["Rerolling with Meyel's Chosen Pahtra"],
      patch: { meyelRerollUsed: true },
      rerolls: true,
    };
  }

  const effects: string[] = [];
  const patch: SheetPatch = {};

  if (degree === "success" || degree === "critical-success") {
    // Panache only matters in an encounter.
    if (save.charmedLife && runtime.encounter) {
      patch.panache = true;
      effects.push(GAINED_PANACHE_EFFECT);
    }

    const sickened = getActiveCondition(runtime.conditions, "sickened");
    if (save.reducesSickened && sickened) {
      patch.conditions = adjustConditionValue(
        runtime.conditions,
        "sickened",
        degree === "critical-success" ? -2 : -1,
      );
      const remaining = getActiveCondition(patch.conditions, "sickened");
      effects.push(
        remaining
          ? `${formatActiveCondition(sickened)} → ${formatActiveCondition(remaining)}`
          : `No longer ${formatActiveCondition(sickened)}`,
      );
    }
  }

  return { degree, effects, patch };
}
