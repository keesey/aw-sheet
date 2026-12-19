import { describe, expect, it } from "vitest";
import { featLevel } from "@/lib/shim-sham/rules/feats";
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
    expect(featLevel("Incredible Initiative")).toBe(15);
    expect(featLevel("Not A Real Feat")).toBe(Number.POSITIVE_INFINITY);
  });

  it.each([
    ["tumbling-theft", 10],
    ["mobile-finisher", 12],
    ["chat-help", 14],
    ["dueling-riposte", 14],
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

  it("extends Dueling Parry to adjacent allies with Selfless Parry", () => {
    const at = (level: number) =>
      sheetAt(level).actions.find((a) => a.id === "dueling-parry")!.description;
    expect(at(9)).not.toContain("Selfless Parry");
    expect(at(10)).toContain("Selfless Parry");
  });

  it("uses Performance (with Meyel's Melody) for Chat, Help!", () => {
    const sheet = sheetAt(14);
    const performance = sheet.skills.find((skill) => skill.name === "Performance")!;
    const action = sheet.actions.find((a) => a.id === "chat-help")!;
    expect(action.bonus).toBe(`+${performance.bonus}`);
    expect(action.statusBonus).toBe(2);
  });

  it("adds the Claws strike at level 13", () => {
    expect(sheetAt(12).weapons.map((w) => w.id)).not.toContain("claws");
    const claws = sheetAt(13).weapons.find((w) => w.id === "claws")!;
    expect(claws.traits).toEqual(["Brawling", "Agile", "Finesse", "Pahtra", "Unarmed"]);
    expect(claws.damage).toContain("S");
  });
});
