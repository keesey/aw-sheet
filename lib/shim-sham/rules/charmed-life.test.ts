import { describe, expect, it } from "vitest";
import { CHARMED_LIFE_LEVEL, hasCharmedLife } from "@/lib/shim-sham/rules/charmed-life";
import { rollSave } from "@/lib/shim-sham/rules/save-roll";
import { formatRollSummary } from "@/lib/shim-sham/sheet/roll";

describe("Charmed Life", () => {
  it("is available from level 8", () => {
    expect(CHARMED_LIFE_LEVEL).toBe(8);
    expect(hasCharmedLife(7)).toBe(false);
    expect(hasCharmedLife(8)).toBe(true);
  });

  it("marks Charmed Life saves in the session log", () => {
    const result = rollSave("reflex", "Reflex", 22, { charmedLife: true });
    expect(result.charmedLife).toBe(true);
    expect(formatRollSummary(result)).toMatch(/^Reflex \(Charmed Life\): \d+ \(\d+ \+ 22\)$/);
    expect(rollSave("reflex", "Reflex", 20).charmedLife).toBeUndefined();
  });
});
