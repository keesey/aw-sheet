import { describe, expect, it } from "vitest";
import { resolveSaveOutcome, rollSave, saveDegreeOptions } from "@/lib/shim-sham/rules/save-roll";
import { formatRollSummary } from "@/lib/shim-sham/sheet/roll";

const ids = (...args: Parameters<typeof saveDegreeOptions>) =>
  saveDegreeOptions(...args).map(({ id }) => id);

describe("save degree options", () => {
  it("leaves out Reflex results that evasion features replace", () => {
    expect(ids("reflex", 6)).toHaveLength(4);
    expect(ids("reflex", 7)).toEqual(["critical-success", "failure", "critical-failure"]);
    expect(ids("reflex", 12)).toHaveLength(3);
    expect(ids("reflex", 13)).toEqual(["critical-success", "failure"]);
  });

  it("offers every result for Fortitude and Will", () => {
    expect(ids("fort", 15)).toHaveLength(4);
    expect(ids("will", 15)).toHaveLength(4);
  });
});

describe("save outcomes", () => {
  const encounter = { encounter: true, conditions: [], meyelRerollUsed: false };

  it("gains panache on a success or critical success with Charmed Life in an encounter", () => {
    const save = rollSave("will", "Will", 10, { charmedLife: true });
    expect(resolveSaveOutcome(save, "success", encounter).patch).toEqual({ panache: true });
    expect(resolveSaveOutcome(save, "critical-success", encounter).patch).toEqual({ panache: true });
    expect(resolveSaveOutcome(save, "failure", encounter).patch).toEqual({});
    expect(resolveSaveOutcome(save, "success", { ...encounter, encounter: false }).patch).toEqual({});
    expect(resolveSaveOutcome(rollSave("will", "Will", 10), "success", encounter).patch).toEqual({});
  });

  it("reduces sickened when Retch succeeds", () => {
    const retch = rollSave("fort", "Retch", 10, { reducesSickened: true });
    const sick = {
      encounter: false,
      conditions: [{ id: "sickened", value: 2 }],
      meyelRerollUsed: false,
    };
    expect(resolveSaveOutcome(retch, "success", sick)).toMatchObject({
      patch: { conditions: [{ id: "sickened", value: 1 }] },
      effects: ["Sickened 2 → Sickened 1"],
    });
    expect(resolveSaveOutcome(retch, "critical-success", sick).patch).toEqual({ conditions: [] });
    expect(resolveSaveOutcome(retch, "failure", sick).patch).toEqual({});
  });

  it("rerolls the first critical failure each day with Meyel's Chosen Pahtra", () => {
    const save = { ...rollSave("will", "Will", 10), d20: 2, total: 12 };
    const outcome = resolveSaveOutcome(save, "critical-failure", encounter);
    expect(outcome).toMatchObject({ rerolls: true, patch: { meyelRerollUsed: true } });
    expect(formatRollSummary({ ...save, outcome })).toBe(
      "Will: 12 (2 + 10), critical failure; Rerolling with Meyel's Chosen Pahtra",
    );

    const used = { ...encounter, meyelRerollUsed: true };
    expect(resolveSaveOutcome(save, "critical-failure", used).rerolls).toBeUndefined();
    expect(resolveSaveOutcome(save, "failure", encounter).rerolls).toBeUndefined();

    const reroll = rollSave("will", "Will", 10, { charmedLife: true, meyelReroll: true });
    expect(resolveSaveOutcome(reroll, "critical-failure", encounter).rerolls).toBeUndefined();
    expect(formatRollSummary(reroll)).toMatch(/^Will \(Charmed Life, Meyel's reroll\): /);
  });

  it("records the result and effects in the session log", () => {
    const save = { ...rollSave("will", "Will", 10, { charmedLife: true }), d20: 12, total: 22 };
    const outcome = resolveSaveOutcome(save, "success", encounter);
    expect(formatRollSummary({ ...save, outcome })).toBe(
      "Will (Charmed Life): 22 (12 + 10), success; Gained panache",
    );
    expect(formatRollSummary(save)).toBe("Will (Charmed Life): 22 (12 + 10)");
  });
});
