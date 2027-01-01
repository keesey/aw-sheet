import { describe, expect, it } from "vitest";
import { applySheetPatch } from "@/lib/shim-sham/rules/apply-sheet-patch";
import { featLevel } from "@/lib/shim-sham/rules/feats";
import { buildSpeedEntries } from "@/lib/shim-sham/rules/speed";
import { validatePatchBody } from "@/lib/shim-sham/rules/patch-security";
import { EXPLORATION_ACTIVITIES } from "@/lib/shim-sham/data/exploration-activities";
import { requireLevelSnapshot } from "@/lib/shim-sham/data/progression";
import { buildCharacterSheet, createDefaultRuntime } from "@/lib/shim-sham/sheet/static";

function sheetAt(level: number) {
  return buildCharacterSheet(createDefaultRuntime(level)).static;
}

function actionIds(level: number): string[] {
  return sheetAt(level).actions.map((action) => action.id);
}

describe("level 10+ feats", () => {
  it("reads feat levels from the progression table", () => {
    expect(featLevel("Tumbling Theft")).toBe(10);
    expect(featLevel("Incredible Initiative")).toBe(11);
    expect(featLevel("Fleet")).toBe(15);
    expect(featLevel("Not A Real Feat")).toBe(Number.POSITIVE_INFINITY);
  });

  it.each([
    ["tumbling-theft", 10],
    ["targeting-finisher", 10],
    ["mobile-finisher", 12],
    ["chat-help", 12],
    ["cast-haste", 13],
    ["cast-slow", 13],
    ["perfect-finisher", 14],
  ])("adds %s at level %i", (id, level) => {
    expect(actionIds(level - 1)).not.toContain(id);
    expect(actionIds(level)).toContain(id);
  });

  it("gives Tumbling Theft a +1 circumstance bonus on Thievery", () => {
    const sheet = sheetAt(10);
    const thievery = sheet.skills.find((skill) => skill.name === "Thievery")!;
    const action = sheet.actions.find((a) => a.id === "tumbling-theft")!;
    expect(action.bonus).toBe(`+${thievery.bonus}`);
    expect(action.circumstanceBonus).toBe(1);
  });

  it("notes Tumbling Teamwork on Tumble Through from level 14", () => {
    const at = (level: number) =>
      sheetAt(level).actions.find((a) => a.id === "tumble-through")!.description;
    expect(at(13)).not.toContain("Tumbling Teamwork");
    expect(at(14)).toContain("Tumbling Teamwork");
  });

  it("gives Maneuver in Flight +2 circumstance from Aerobatics Mastery at level 15", () => {
    const at = (level: number) => sheetAt(level).actions.find((a) => a.id === "maneuver-in-flight")!;
    expect(at(14).circumstanceBonus).toBeUndefined();
    expect(at(15).circumstanceBonus).toBe(2);
    expect(at(15).description).toContain("Aerobatics Mastery");
  });

  it("adds 5 feet to land and climb Speeds from Fleet at level 15", () => {
    const at = (level: number) =>
      buildSpeedEntries(requireLevelSnapshot(level)).map((s) => [s.label, s.value]);
    expect(at(14)).toEqual(expect.arrayContaining([["Land", 25], ["Climb", 25]]));
    expect(at(15)).toEqual(expect.arrayContaining([["Land", 30], ["Climb", 30]]));
  });

  it("notes Chat, Help! on Livestream from level 12", () => {
    const livestream = EXPLORATION_ACTIVITIES.find((a) => a.id === "livestream")!;
    expect(livestream.note?.(11)).toBeUndefined();
    expect(livestream.note?.(12)).toContain("Chat, Help!");
  });

  it("drops feats that are no longer in the plan", () => {
    expect(featLevel("Incredible Scout")).toBe(Number.POSITIVE_INFINITY);
    expect(featLevel("Dueling Riposte")).toBe(Number.POSITIVE_INFINITY);
    expect(featLevel("Virtuosic Performer")).toBe(Number.POSITIVE_INFINITY);
  });

  it("uses Performance (with Meyel's Melody) for Chat, Help!", () => {
    const sheet = sheetAt(12);
    const performance = sheet.skills.find((skill) => skill.name === "Performance")!;
    const action = sheet.actions.find((a) => a.id === "chat-help")!;
    expect(action.bonus).toBe(`+${performance.bonus}`);
    expect(action.statusBonus).toBe(2);
  });

  it("replaces Predatory (Claws) with haste and slow at level 13", () => {
    expect(sheetAt(13).weapons.map((w) => w.id)).not.toContain("claws");
    const slowAt = (level: number) => sheetAt(level).actions.find((a) => a.id === "cast-slow")!;
    expect(slowAt(13).spell).toMatchObject({ rank: 3, save: "DC 31 Fort" });
    expect(slowAt(15).spell?.save).toBe("DC 34 Fort");
  });

  it("lowers the slow DC for stupefied and frightened", () => {
    const runtime = {
      ...createDefaultRuntime(13),
      conditions: [
        { id: "frightened", value: 1 },
        { id: "stupefied", value: 2 },
      ],
    };
    const slow = buildCharacterSheet(runtime).static.actions.find((a) => a.id === "cast-slow")!;
    expect(slow.spell?.save).toBe("DC 28 Fort");
  });

  it("allows each spell once per day until a rest", () => {
    const cast = applySheetPatch(createDefaultRuntime(13), { hasteUsed: true });
    expect(cast).toMatchObject({ hasteUsed: true, slowUsed: false });
    expect(validatePatchBody({ hasteUsed: false })).toMatch(/hasteUsed/);
    expect(applySheetPatch(cast, { panache: true }).hasteUsed).toBe(true);
    expect(applySheetPatch(cast, { action: "rest" }).hasteUsed).toBe(false);
  });
});

describe("Perfect Finisher roll", () => {
  it("rolls the attack twice and keeps the better d20", async () => {
    const { rollStrikeAttack } = await import("@/lib/shim-sham/rules/strike-roll");
    for (let i = 0; i < 50; i++) {
      const result = rollStrikeAttack("jaws", "Jaws", 10, 0, "finisher", { fortune: true });
      expect(result.fortuneRolls).toHaveLength(2);
      expect(result.d20).toBe(Math.max(...result.fortuneRolls!));
      expect(result.total).toBe(result.d20 + 10);
    }
    const plain = rollStrikeAttack("jaws", "Jaws", 10, 0, "finisher");
    expect(plain.fortuneRolls).toBeUndefined();
  });
});
