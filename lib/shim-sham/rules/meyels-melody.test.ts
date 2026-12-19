import { describe, expect, it } from "vitest";
import { applySheetPatch } from "@/lib/shim-sham/rules/apply-sheet-patch";
import { parseSheetPatch } from "@/lib/shim-sham/rules/patch";
import { validatePatchBody } from "@/lib/shim-sham/rules/patch-security";
import { restPatch } from "@/lib/shim-sham/rules/runtime-reset";
import { requireLevelSnapshot } from "@/lib/shim-sham/data/progression";
import {
  EXPLORATION_ACTIVITIES,
  explorationActivityBonusSource,
} from "@/lib/shim-sham/data/exploration-activities";
import { buildCharacterSheet, createDefaultRuntime } from "@/lib/shim-sham/sheet/static";

function performanceBonus(level: number): number {
  const sheet = buildCharacterSheet(createDefaultRuntime(level));
  return sheet.static.skills.find((skill) => skill.name === "Performance")!.bonus;
}

function actionIds(level: number): string[] {
  return buildCharacterSheet(createDefaultRuntime(level)).static.actions.map((a) => a.id);
}

describe("Meyel's Melody", () => {
  it("adds a +2 status bonus to Performance from level 9", () => {
    // Level 8 → 9: Performance rank unchanged (master), +1 from level, +2 status.
    expect(performanceBonus(9) - performanceBonus(8)).toBe(3);
  });

  it("tracks the status bonus separately on Performance and its actions", () => {
    const sheet = buildCharacterSheet(createDefaultRuntime(9));
    const performance = sheet.static.skills.find((skill) => skill.name === "Performance")!;
    expect(performance.statusBonus).toBe(2);
    for (const id of ["leading-dance", "perform", "create-a-diversion", "demoralize-performance"]) {
      const action = sheet.static.actions.find((a) => a.id === id)!;
      expect(action.statusBonus, id).toBe(2);
      expect(action.bonus, id).toBe(`+${performance.bonus}`);
    }
    const athletics = sheet.static.skills.find((skill) => skill.name === "Athletics")!;
    expect(athletics.statusBonus).toBeUndefined();
    expect(buildCharacterSheet(createDefaultRuntime(8)).static.skills.some((s) => s.statusBonus)).toBe(
      false,
    );
  });

  it("swaps Demoralize to Performance and adds Create a Diversion at level 9", () => {
    expect(actionIds(8)).toContain("demoralize");
    expect(actionIds(8)).not.toContain("demoralize-performance");
    expect(actionIds(8)).not.toContain("create-a-diversion");
    expect(actionIds(9)).not.toContain("demoralize");
    expect(actionIds(9)).toContain("demoralize-performance");
    expect(actionIds(9)).toContain("create-a-diversion");
  });

  it("uses Performance for Make an Impression from level 9", () => {
    const activity = EXPLORATION_ACTIVITIES.find((a) => a.id === "make-an-impression")!;
    expect(explorationActivityBonusSource(activity, 8)).toBe("Diplomacy");
    expect(explorationActivityBonusSource(activity, 9)).toBe("Performance");
  });

  it("adds level to rest healing when listening to music", () => {
    const level = 9;
    const runtime = { ...createDefaultRuntime(level), currentHp: 1 };
    const con = Math.max(1, requireLevelSnapshot(level).attributes.CON);

    const withoutMusic = restPatch(runtime);
    const withMusic = parseSheetPatch(restPatch(runtime, true))!;
    expect(validatePatchBody(withMusic)).toBeNull();

    expect(applySheetPatch(runtime, withoutMusic).currentHp).toBe(1 + con * level);
    expect(applySheetPatch(runtime, withMusic).currentHp).toBe(1 + con * level + level);
  });

  it("ignores music below level 9", () => {
    const runtime = { ...createDefaultRuntime(8), currentHp: 1 };
    const con = Math.max(1, requireLevelSnapshot(8).attributes.CON);
    expect(applySheetPatch(runtime, restPatch(runtime, true)).currentHp).toBe(1 + con * 8);
  });
});
