import { afterEach, describe, expect, it, vi } from "vitest";
import type { ActiveCondition } from "@/lib/types";
import { requireLevelSnapshot } from "@/lib/shim-sham/data/progression";
import {
  attackDeltaForStrike,
  effectiveAttributes,
  resolveConditionEffects,
} from "@/lib/shim-sham/rules/condition-effects";
import { getSkillKeyAttributes } from "@/lib/shim-sham/rules/skills";
import { rollStrikeAttack, rollStrikeOutcome } from "@/lib/shim-sham/rules/strike-roll";
import { formatRollSummary } from "@/lib/shim-sham/sheet/roll";
import {
  buildWeaponStrikes,
  kickbackAttackPenalty,
  kickbackDamageBonus,
} from "@/lib/shim-sham/rules/strikes";

function breachingGunStrike(conditions: ActiveCondition[] = []) {
  const level = requireLevelSnapshot(6);
  const effects = resolveConditionEffects(conditions, level, getSkillKeyAttributes());
  const effectiveLevel = {
    ...level,
    attributes: effectiveAttributes(level.attributes, effects.attributeDelta),
  };
  const weapons = buildWeaponStrikes(effectiveLevel, {
    attackDelta: (strike) => attackDeltaForStrike(effects, strike),
  });
  const strike = weapons.find((weapon) => weapon.id === "breaching-gun");
  if (!strike) throw new Error("Breaching gun strike missing");
  return { strike, effectiveStr: effectiveLevel.attributes.STR };
}

describe("kickback", () => {
  it("ignores attack penalty when effective Strength is +2 or higher", () => {
    expect(kickbackAttackPenalty(2)).toBe(0);
    expect(kickbackAttackPenalty(3)).toBe(0);
  });

  it("applies −2 attack penalty when effective Strength is below +2", () => {
    expect(kickbackAttackPenalty(1)).toBe(-2);
    expect(kickbackAttackPenalty(0)).toBe(-2);
  });

  it("adds +1 damage for kickback weapons", () => {
    expect(kickbackDamageBonus(["Kickback"])).toBe(1);
    expect(kickbackDamageBonus(["Projectile"])).toBe(0);
  });

  it("adds kickback damage without attack penalty at full Strength", () => {
    const { strike, effectiveStr } = breachingGunStrike();
    expect(effectiveStr).toBeGreaterThanOrEqual(2);
    expect(strike.damage).toBe("2d10+1 P (Expend 1)");
    const zeroPistol = buildWeaponStrikes(requireLevelSnapshot(6)).find(
      (weapon) => weapon.id === "zero-pistol",
    );
    expect(strike.mapAttacks[0]).toBe(zeroPistol?.mapAttacks[0]);
  });

  it("applies kickback attack penalty while enfeebled", () => {
    const healthy = breachingGunStrike();
    const enfeebled = breachingGunStrike([{ id: "enfeebled", value: 1 }]);
    expect(enfeebled.effectiveStr).toBe(healthy.effectiveStr - 1);
    expect(enfeebled.strike.mapAttacks[0]).toBe(healthy.strike.mapAttacks[0] - 2);
    expect(enfeebled.strike.damage).toBe(healthy.strike.damage);
  });
});

describe("Superior rapier with Flaming and Shock Modules", () => {
  afterEach(() => vi.restoreAllMocks());

  const strikes = buildWeaponStrikes(requireLevelSnapshot(10));
  const rapier = strikes.find((weapon) => weapon.id === "rapier")!;

  it("has tracking +2 and lists the module damage before precision", () => {
    const ribbon = strikes.find((weapon) => weapon.id === "battle-ribbon")!;
    expect(rapier.mapAttacks[0]).toBe(ribbon.mapAttacks[0] + 1);
    expect(rapier.damage).toMatch(/^2d6\+\d+ P \+1d6 fire \+1d6 electricity \+4 precision$/);
    expect(rapier.upgradeCritNotes).toHaveLength(2);
  });

  it("rolls module damage and doubles it on a critical success", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const moduleTotals = (degree: "success" | "critical-success") =>
      rollStrikeOutcome(degree, rapier.damageProfile, "default")
        .damageLines.filter((line) => /fire|electricity/.test(line.label))
        .map((line) => line.subtotal);
    expect(moduleTotals("success")).toEqual([4, 4]);
    expect(moduleTotals("critical-success")).toEqual([8, 8]);
  });
});

describe("Strike in two steps", () => {
  afterEach(() => vi.restoreAllMocks());

  const strikes = buildWeaponStrikes(requireLevelSnapshot(10));
  const rapier = strikes.find((weapon) => weapon.id === "rapier")!.damageProfile;
  const crossbolter = strikes.find((weapon) => weapon.id === "crossbolter")!.damageProfile;

  it("rolls only the attack at first", () => {
    const attack = rollStrikeAttack("rapier", "Rapier", 20, 0, "default");
    expect(attack.total).toBe(attack.d20 + 20);
    expect(attack.outcome).toBeUndefined();
  });

  it("takes the result from the choice, not from the d20", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const hit = rollStrikeOutcome("success", rapier, "default");
    expect(hit.damageLines.some((line) => line.critMultiplier)).toBe(false);
    expect(hit.damageLines.some((line) => line.label.includes("deadly"))).toBe(false);
    const crit = rollStrikeOutcome("critical-success", rapier, "default");
    // Everything doubles except the deadly d8.
    expect(crit.damageTotal).toBe(hit.damageTotal * 2 + 8);
  });

  it("deals no damage on a miss", () => {
    for (const degree of ["failure", "critical-failure"] as const) {
      for (const mode of ["default", "finisher"] as const) {
        expect(rollStrikeOutcome(degree, rapier, mode)).toEqual({
          degree,
          damageLines: [],
          damageTotal: 0,
        });
      }
    }
  });

  it("deals half precise strike damage when Confident Finisher fails, but not critically", () => {
    vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
    const failure = rollStrikeOutcome("failure", rapier, "finisher", { failureDamage: true });
    expect(failure.damageLines).toHaveLength(1);
    expect(failure.damageLines[0]).toMatchObject({
      label: "half 4d6 piercing",
      rolls: [1, 4, 4, 4],
      halved: true,
    });
    expect(failure.damageTotal).toBe(6);

    const options = { failureDamage: true };
    expect(rollStrikeOutcome("critical-failure", rapier, "finisher", options).damageTotal).toBe(0);
    expect(rollStrikeOutcome("failure", crossbolter, "finisher", options).damageTotal).toBe(0);
  });

  it("logs the attack, the result and damage by type on one line", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const attack = { ...rollStrikeAttack("rapier", "Rapier", 20, 0, "default"), d20: 12, total: 32 };
    expect(formatRollSummary(attack)).toBe("Rapier: attack 32 (12 + 20)");

    const crit = rollStrikeOutcome("critical-success", rapier, "default");
    const [weapon, fire, electricity, precision, deadly] = crit.damageLines.map((l) => l.subtotal);
    expect(formatRollSummary({ ...attack, outcome: crit })).toBe(
      `Rapier: attack 32 (12 + 20), critical success, damage ${crit.damageTotal} ` +
        `(${weapon} piercing + ${fire} fire + ${electricity} electricity + ${precision} precision + ${deadly} deadly)` +
        "; critical specialization: off-guard until your next turn" +
        "; upgrade critical effects: 1d10 persistent fire, equal electricity damage to up to 2 other creatures within 10 ft. of target",
    );

    const half = rollStrikeOutcome("failure", rapier, "finisher", { failureDamage: true });
    expect(formatRollSummary({ ...attack, outcome: half })).toBe(
      "Rapier: attack 32 (12 + 20), failure, damage 8 piercing",
    );

    const miss = rollStrikeOutcome("failure", rapier, "default");
    expect(formatRollSummary({ ...attack, outcome: miss })).toBe(
      "Rapier: attack 32 (12 + 20), failure",
    );
  });

  it("names the finisher in the log", () => {
    const attack = {
      ...rollStrikeAttack("rapier", "Rapier", 20, 0, "finisher", {
        finisher: { name: "Confident Finisher" },
      }),
      d20: 12,
      total: 32,
    };
    expect(formatRollSummary(attack)).toBe("Confident Finisher — Rapier: attack 32 (12 + 20)");
  });

  it("gives the critical specialization effect only on a critical success", () => {
    for (const { damageProfile, critSpecialization } of strikes) {
      expect(critSpecialization).toBeTruthy();
      const effect = (degree: Parameters<typeof rollStrikeOutcome>[0]) =>
        rollStrikeOutcome(degree, damageProfile, "default").critSpecialization;
      expect(effect("critical-success")).toBe(critSpecialization);
      expect(effect("success")).toBeUndefined();
      expect(effect("failure")).toBeUndefined();
    }
  });

  it("gives installed upgrades' critical effects only on a critical success", () => {
    for (const { damageProfile, upgradeCritNotes } of strikes) {
      const notes = (degree: Parameters<typeof rollStrikeOutcome>[0]) =>
        rollStrikeOutcome(degree, damageProfile, "default").upgradeCritNotes;
      expect(notes("critical-success")).toEqual(upgradeCritNotes);
      expect(notes("success")).toBeUndefined();
      expect(notes("failure")).toBeUndefined();
      expect(notes("critical-failure")).toBeUndefined();
    }
    expect(rollStrikeOutcome("critical-success", rapier, "default").upgradeCritNotes).toHaveLength(2);
  });

  it("has no critical specialization before Weapon Expertise at level 5", () => {
    for (const { damageProfile } of buildWeaponStrikes(requireLevelSnapshot(4))) {
      const crit = rollStrikeOutcome("critical-success", damageProfile, "default");
      expect(crit.critSpecialization).toBeUndefined();
    }
  });

  it("lists the Targeting Finisher effect for the chosen target on a hit", () => {
    const finisher = { name: "Targeting Finisher", target: "head" } as const;
    const outcome = (degree: Parameters<typeof rollStrikeOutcome>[0]) =>
      rollStrikeOutcome(degree, rapier, "finisher", { finisher });
    expect(outcome("failure").finisherEffect).toBeUndefined();
    expect(outcome("critical-failure").finisherEffect).toBeUndefined();
    expect(outcome("success").finisherEffect).toBe("stupefied 2 until the end of your next turn");

    const crit = outcome("critical-success");
    expect(crit.finisherEffect).toBe(
      "stupefied 2 until the end of your next turn, and stupefied 1 for 1 minute",
    );
    const attack = rollStrikeAttack("rapier", "Rapier", 20, 0, "finisher", { finisher });
    const log = formatRollSummary({ ...attack, outcome: crit });
    expect(log).toMatch(/^Targeting Finisher \(Head\) — Rapier: attack /);
    expect(log).toMatch(
      /; critical specialization: off-guard until your next turn; upgrade critical effects: 1d10 persistent fire, equal electricity damage to up to 2 other creatures within 10 ft\. of target; target: stupefied 2 until the end of your next turn, and stupefied 1 for 1 minute$/,
    );
  });
});
