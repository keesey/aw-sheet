import { degreeLabel, type StrikeRollResult } from "@/lib/shim-sham/rules/strike-roll";
import type { SaveRollResult } from "@/lib/shim-sham/rules/save-roll";
import { finisherLabel } from "@/lib/shim-sham/rules/targeting-finisher";

export type DamageRollLine = {
  label: string;
  /** Damage type (or "precision" / "deadly") without the dice, for the session log. */
  type: string;
  rolls: number[];
  modifier: number;
  subtotal: number;
  /** When set (>1), damage was multiplied on a critical hit (rolls are shown once). */
  critMultiplier?: number;
  /** Subtotal is half the rolls, rounded down (rolls are shown in full). */
  halved?: boolean;
};

export type CheckRollResult = {
  kind: "check";
  label: string;
  d20: number;
  bonus: number;
  total: number;
  /** Take Cover ends when using an attack action. */
  endsCover?: boolean;
};

export type RollResult = CheckRollResult | SaveRollResult | StrikeRollResult;

function rollD(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export function rollD20(): number {
  return rollD(20);
}

export function rollDiceNotation(notation: string): { rolls: number[]; total: number } {
  const match = notation.match(/^(\d+)d(\d+)$/);
  if (!match) {
    return { rolls: [], total: 0 };
  }
  const count = parseInt(match[1], 10);
  const sides = parseInt(match[2], 10);
  const rolls = Array.from({ length: count }, () => rollD(sides));
  return { rolls, total: rolls.reduce((sum, roll) => sum + roll, 0) };
}

export function rollCheck(
  label: string,
  bonus: number,
  options?: { endsCover?: boolean },
): CheckRollResult {
  const d20 = rollD20();
  return {
    kind: "check",
    label,
    d20,
    bonus,
    total: d20 + bonus,
    endsCover: options?.endsCover,
  };
}

function formatD20Breakdown(d20: number, bonus: number): string | null {
  if (bonus === 0) return null;
  const bonusText = bonus < 0 ? ` - ${Math.abs(bonus)}` : ` + ${bonus}`;
  return `${d20}${bonusText}`;
}

/** e.g. "damage 13 piercing" or "damage 45 (18 piercing + 4 fire + 23 precision)". */
function formatDamageSummary(lines: DamageRollLine[], total: number): string {
  const parts = lines.map((line) => `${line.subtotal} ${line.type}`);
  return parts.length === 1 ? `damage ${parts[0]}` : `damage ${total} (${parts.join(" + ")})`;
}

/** One-line summary for session notes. */
export function formatRollSummary(result: RollResult): string {
  if (result.kind !== "strike") {
    const isSave = result.kind === "save";
    const tags = isSave
      ? [
          ...(result.charmedLife ? ["Charmed Life"] : []),
          ...(result.meyelReroll ? ["Meyel's reroll"] : []),
        ]
      : [];
    const label = tags.length > 0 ? `${result.label} (${tags.join(", ")})` : result.label;
    const breakdown = formatD20Breakdown(result.d20, result.bonus);
    const roll = breakdown ? `${label}: ${result.total} (${breakdown})` : `${label}: ${result.total}`;
    if (!isSave || !result.outcome) return roll;
    return [`${roll}, ${degreeLabel(result.outcome.degree).toLowerCase()}`, ...result.outcome.effects].join("; ");
  }

  const mapSuffix = result.mapIndex > 0 ? ` (MAP ${result.mapIndex + 1})` : "";
  const outcome = result.outcome ? `, ${degreeLabel(result.outcome.degree).toLowerCase()}` : "";
  const damage = result.outcome?.damageLines.length
    ? `, ${formatDamageSummary(result.outcome.damageLines, result.outcome.damageTotal)}`
    : "";
  const breakdown = formatD20Breakdown(result.d20, result.bonus);
  const fortune = result.fortuneRolls
    ? `, rolled twice: ${result.fortuneRolls.join(" & ")}`
    : "";
  const attack = breakdown
    ? `attack ${result.total} (${breakdown})`
    : `attack ${result.total}`;
  const critSpecialization = result.outcome?.critSpecialization
    ? `; critical specialization: ${result.outcome.critSpecialization}`
    : "";
  const upgradeCritNotes = result.outcome?.upgradeCritNotes?.length
    ? `; upgrade critical effects: ${result.outcome.upgradeCritNotes.join(", ")}`
    : "";
  const finisherEffect = result.outcome?.finisherEffect
    ? `; target: ${result.outcome.finisherEffect}`
    : "";
  const finisher = result.finisher ? `${finisherLabel(result.finisher)} — ` : "";
  return `${finisher}${result.label}${mapSuffix}: ${attack}${fortune}${outcome}${damage}${critSpecialization}${upgradeCritNotes}${finisherEffect}`;
}

/** Parse the first numeric bonus from strings like "+12" or "+15/+10/+5". */
export function parseRollBonusString(bonus: string): number {
  const match = bonus.match(/([+-]?\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/** Parse a three-part MAP bonus string like "+15 / +10 / +5". */
export function parseMapAttackValues(bonus: string): [number, number, number] | null {
  if (!bonus.includes("/")) return null;
  const parts = bonus.split("/").map((part) => part.trim());
  if (parts.length !== 3) return null;
  const values = parts.map((part) => parseRollBonusString(part));
  return values.every((value) => !Number.isNaN(value)) ? values as [number, number, number] : null;
}
