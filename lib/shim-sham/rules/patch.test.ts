import { describe, expect, it } from "vitest";
import { parseSheetPatch, parseLocalRuntime } from "@/lib/shim-sham/rules/patch";

describe("parseSheetPatch", () => {
  it("accepts a valid toggle patch", () => {
    expect(parseSheetPatch({ panache: true })).toEqual({ panache: true });
  });

  it("accepts a rest action patch", () => {
    expect(parseSheetPatch({ action: "rest", currentHp: 42 })).toEqual({
      action: "rest",
      currentHp: 42,
    });
  });

  it("rejects unknown actions", () => {
    expect(parseSheetPatch({ action: "invalid" })).toBeNull();
  });

  it("ignores malformed condition entries", () => {
    expect(parseSheetPatch({ conditions: [{ id: 1 }] })).toEqual({});
  });

  it("rejects notes that exceed the max length", () => {
    expect(parseSheetPatch({ notes: "x".repeat(32_769) })).toBeNull();
  });

  it("rejects ad hoc items with disallowed URLs", () => {
    expect(
      parseSheetPatch({
        adHocItems: [{ id: "1", name: "Gadget", bulk: "L", url: "https://evil.example" }],
      }),
    ).toBeNull();
  });

  it("keeps an ad hoc item's container and rejects unknown containers", () => {
    expect(
      parseSheetPatch({ adHocItems: [{ id: "1", name: "Crate", bulk: "2", container: "cloud" }] }),
    ).toEqual({ adHocItems: [{ id: "1", name: "Crate", bulk: "2", container: "cloud" }] });
    expect(
      parseSheetPatch({ adHocItems: [{ id: "1", name: "Crate", bulk: "2", container: "pocket" }] }),
    ).toBeNull();
  });

  it("accepts acquired consumable counts", () => {
    expect(parseSheetPatch({ consumablesAcquired: { hypopen: 2 } })).toEqual({
      consumablesAcquired: { hypopen: 2 },
    });
    expect(parseSheetPatch({ consumablesAcquired: { hypopen: "2" } })).toEqual({});
  });

  it("accepts gear containers and rejects unknown ones", () => {
    expect(parseSheetPatch({ gearContainer: { "cable-line": "held" } })).toEqual({
      gearContainer: { "cable-line": "held" },
    });
    expect(parseSheetPatch({ gearContainer: { "cable-line": "cloud" } })).toBeNull();
  });
});

describe("parseLocalRuntime", () => {
  it("parses valid runtime JSON", () => {
    const runtime = {
      level: 1,
      currentHp: 10,
      encounter: false,
      conditions: [],
    };
    expect(parseLocalRuntime(JSON.stringify(runtime))).toEqual(runtime);
  });

  it("returns null for corrupt JSON", () => {
    expect(parseLocalRuntime("{not json")).toBeNull();
  });
});
