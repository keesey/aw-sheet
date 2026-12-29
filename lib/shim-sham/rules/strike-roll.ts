import type { StrikeDamageProfile } from "@/lib/types";
import type { StrikeDamageMode } from "@/lib/shim-sham/rules/strike-open-options";
import { rollD20, rollDiceNotation, type DamageRollLine } from "@/lib/shim-sham/sheet/roll";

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
  damageLines: DamageRollLine[];
  damageTotal: number;
  critNote?: string;
  critDice?: string;
  isCrit: boolean;
  isFumble: boolean;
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
    rolls: weaponRoll.rolls,
    modifier: damage.flatBonus,
    subtotal: weaponRoll.total + damage.flatBonus,
  };
}

function buildExtraDamageLines(damage: StrikeDamageProfile): DamageRollLine[] {
  return (damage.extraDamage ?? []).map(({ dice, type }) => {
    const roll = rollDiceNotation(dice);
    return { label: `${dice} ${type}`, rolls: roll.rolls, modifier: 0, subtotal: roll.total };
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
      rolls: finisherRoll.rolls,
      modifier: 0,
      subtotal: finisherRoll.total,
    };
  }

  return {
    label: `${damage.preciseStrike} precision`,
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
      rolls: deadlyRoll.rolls,
      modifier: 0,
      subtotal: deadlyRoll.total,
    },
  ];
}

export function rollStrikeAttack(
  strikeId: string,
  label: string,
  bonus: number,
  mapIndex: number,
  damage: StrikeDamageProfile,
  damageMode: StrikeDamageMode,
  options: { fortune?: boolean } = {},
): StrikeRollResult {
  const fortuneRolls: [number, number] | undefined = options.fortune
    ? [rollD20(), rollD20()]
    : undefined;
  const d20 = fortuneRolls ? Math.max(...fortuneRolls) : rollD20();
  const isCrit = d20 === 20;
  const isFumble = d20 === 1;

  let damageLines = [buildWeaponDamageLine(damage), ...buildExtraDamageLines(damage)];
  const precisionLine = buildPrecisionLine(damage, damageMode);
  if (precisionLine) damageLines.push(precisionLine);
  if (isCrit) {
    damageLines = applyCritMultiplier(damageLines);
    damageLines = appendDeadlyOnCrit(damageLines, damage.critDice);
  }

  const damageTotal = damageLines.reduce((sum, line) => sum + line.subtotal, 0);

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
    damageLines,
    damageTotal,
    critNote: damage.critNote,
    critDice: damage.critDice,
    isCrit,
    isFumble,
  };
}
