import { describe, expect, it } from "vitest";
import { PROGRESSION } from "@/lib/shim-sham/data/progression";
import { buildCharacterSheet, createDefaultRuntime } from "@/lib/shim-sham/sheet/static";
import { deriveSheetViewModel } from "@/lib/shim-sham/sheet/sheet-view-model";

describe("deriveSheetViewModel", () => {
  it.each(PROGRESSION.map(({ level }) => level))("builds the sheet at level %i", (level) => {
    const vm = deriveSheetViewModel(buildCharacterSheet(createDefaultRuntime(level)));
    const athletics = vm.data.skills.find((skill) => skill.name === "Athletics");
    // Untrained checks are just the attribute modifier.
    expect(vm.athleticsBonus).toBe(athletics?.bonus ?? vm.level.attributes.STR);
  });

  it("builds the sheet for a new character with no saved data", () => {
    const vm = deriveSheetViewModel(buildCharacterSheet(createDefaultRuntime()));
    expect(vm.runtime.level).toBe(1);
    expect(vm.data.skills.some((skill) => skill.name === "Athletics")).toBe(false);
  });
});
