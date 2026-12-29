import type { StrikeDamageProfile } from "@/lib/types";
import type { StrikeDamageMode } from "@/lib/shim-sham/rules/strike-open-options";
import { targetingFinisherEffect, type StrikeFinisher } from "@/lib/shim-sham/rules/targeting-finisher";
import { rollD20, rollDiceNotation, type DamageRollLine } from "@/lib/shim-sham/sheet/roll";

export type DegreeOfSuccess =
  | "critical-failure"
  | "failure"
  | "success"
  | "critical-success";

/** Best to worst, in the order the buttons are shown. */
export const DEGREES_OF_SUCCESS: readonly { id: DegreeOfSuccess; label: string }[] = [
  { id: "critical-success", label: "Critical Success" },
  { id: "success", label: "Success" },
  { id: "failure", label: "Failure" },
  { id: "critical-failure", label: "Critical Failure" },
];

export function degreeLabel(degree: DegreeOfSuccess): string {
  return DEGREES_OF_SUCCESS.find((entry) => entry.id === degree)!.label;
}

export type StrikeOutcome = {
  degree: DegreeOfSuccess;
  /** Empty when the Strike deals no damage. */
  damageLines: DamageRollLine[];
  damageTotal: number;
  /** Critical specialization effect, on a critical success with a weapon that has one. */
  critSpecialization?: string;
  /** Critical hit effects of installed upgrades, on a critical success. */
  upgradeCritNotes?: string[];
  /** Targeting Finisher's effect on the chosen body part, on a success or critical success. */
  finisherEffect?: string;
};

export type StrikeRollResult = {
  kind: "strike";
  strikeId: string;
  label: string;
  mapIndex: number;
  d20: number;
  /** Both d20s when the attack was rolled twice (fortune); d20 is the better one. */
  fortuneRolls?: [number, number];
  bonus: number;
  total: number;
  damageMode: StrikeDamageMode;
  /** The finisher the Strike is part of. */
  finisher?: StrikeFinisher;
  /** Set once the degree of success is chosen and damage is rolled. */
  outcome?: StrikeOutcome;
};

const DAMAGE_TYPE_NAMES: Record<string, string> = {
  B: "bludgeoning",
  P: "piercing",
  S: "slashing",
  C: "cold",
};

function formatDamageType(type: string): string {
  if (type.includes("/")) {
    return type
      .split("/")
      .map((part) => DAMAGE_TYPE_NAMES[part.trim()] ?? part.trim().toLowerCase())
      .join("/");
  }
  return DAMAGE_TYPE_NAMES[type] ?? type.toLowerCase();
}

function applyCritMultiplier(lines: DamageRollLine[]): DamageRollLine[] {
  return lines.map((line) => ({
    ...line,
    critMultiplier: 2,
    subtotal: line.subtotal * 2,
  }));
}

function buildWeaponDamageLine(damage: StrikeDamageProfile): DamageRollLine {
  const weaponRoll = rollDiceNotation(damage.weaponDice);
  return {
    label: `${damage.weaponDice} ${formatDamageType(damage.damageType)}`,
    type: formatDamageType(damage.damageType),
    rolls: weaponRoll.rolls,
    modifier: damage.flatBonus,
    subtotal: weaponRoll.total + damage.flatBonus,
  };
}

function buildExtraDamageLines(damage: StrikeDamageProfile): DamageRollLine[] {
  return (damage.extraDamage ?? []).map(({ dice, type }) => {
    const roll = rollDiceNotation(dice);
    return { label: `${dice} ${type}`, type, rolls: roll.rolls, modifier: 0, subtotal: roll.total };
  });
}

function buildPrecisionLine(
  damage: StrikeDamageProfile,
  damageMode: StrikeDamageMode,
): DamageRollLine | null {
  if (damage.preciseStrike <= 0) return null;

  if (damageMode === "finisher") {
    const finisherRoll = rollDiceNotation(damage.finisherDice);
    return {
      label: `${damage.finisherDice} precision`,
      type: "precision",
      rolls: finisherRoll.rolls,
      modifier: 0,
      subtotal: finisherRoll.total,
    };
  }

  return {
    label: `${damage.preciseStrike} precision`,
    type: "precision",
    rolls: [],
    modifier: damage.preciseStrike,
    subtotal: damage.preciseStrike,
  };
}

function appendDeadlyOnCrit(lines: DamageRollLine[], critDice?: string): DamageRollLine[] {
  if (!critDice) return lines;
  const deadlyRoll = rollDiceNotation(critDice);
  return [
    ...lines,
    {
      label: `${critDice} deadly`,
      type: "deadly",
      rolls: deadlyRoll.rolls,
      modifier: 0,
      subtotal: deadlyRoll.total,
    },
  ];
}

/** Confident Finisher on a failure: half the finisher's precise strike damage, of the weapon's type. */
function buildFailureLine(damage: StrikeDamageProfile): DamageRollLine | null {
  if (damage.preciseStrike <= 0) return null;
  const roll = rollDiceNotation(damage.finisherDice);
  return {
    label: `half ${damage.finisherDice} ${formatDamageType(damage.damageType)}`,
    type: formatDamageType(damage.damageType),
    rolls: roll.rolls,
    modifier: 0,
    halved: true,
    subtotal: Math.floor(roll.total / 2),
  };
}

/** First step of a Strike: the attack roll alone. Damage waits for the degree of success. */
export function rollStrikeAttack(
  strikeId: string,
  label: string,
  bonus: number,
  mapIndex: number,
  damageMode: StrikeDamageMode,
  options: { fortune?: boolean; finisher?: StrikeFinisher } = {},
): StrikeRollResult {
  const fortuneRolls: [number, number] | undefined = options.fortune
    ? [rollD20(), rollD20()]
    : undefined;
  const d20 = fortuneRolls ? Math.max(...fortuneRolls) : rollD20();

  return {
    kind: "strike",
    strikeId,
    label,
    mapIndex,
    d20,
    ...(fortuneRolls ? { fortuneRolls } : {}),
    bonus,
    total: d20 + bonus,
    damageMode,
    ...(options.finisher ? { finisher: options.finisher } : {}),
  };
}

/** Second step of a Strike: roll all the damage for the chosen degree of success. */
export function rollStrikeOutcome(
  degree: DegreeOfSuccess,
  damage: StrikeDamageProfile,
  damageMode: StrikeDamageMode,
  options: { failureDamage?: boolean; finisher?: StrikeFinisher } = {},
): StrikeOutcome {
  let damageLines: DamageRollLine[] = [];

  if (degree === "success" || degree === "critical-success") {
    damageLines = [buildWeaponDamageLine(damage), ...buildExtraDamageLines(damage)];
    const precisionLine = buildPrecisionLine(damage, damageMode);
    if (precisionLine) damageLines.push(precisionLine);
    if (degree === "critical-success") {
      damageLines = applyCritMultiplier(damageLines);
      damageLines = appendDeadlyOnCrit(damageLines, damage.critDice);
    }
  } else if (degree === "failure" && options.failureDamage) {
    const failureLine = buildFailureLine(damage);
    if (failureLine) damageLines.push(failureLine);
  }

  const target = options.finisher?.target;
  const finisherEffect =
    target && (degree === "success" || degree === "critical-success")
      ? targetingFinisherEffect(target, degree === "critical-success")
      : undefined;

  return {
    degree,
    damageLines,
    damageTotal: damageLines.reduce((sum, line) => sum + line.subtotal, 0),
    ...(degree === "critical-success" && damage.critSpecialization
      ? { critSpecialization: damage.critSpecialization }
      : {}),
    ...(degree === "critical-success" && damage.upgradeCritNotes?.length
      ? { upgradeCritNotes: damage.upgradeCritNotes }
      : {}),
    ...(finisherEffect ? { finisherEffect } : {}),
  };
}
