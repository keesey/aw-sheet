import { describe, expect, it } from "vitest";
import { DEFAULT_CLOUD_STORAGE } from "@/lib/shim-sham/data/cloud-storage";
import {
  canDrawWeaponStrike,
  canDropWeaponStrike,
  canSheatheWeaponStrike,
  drawStrikesForInventoryItemPatch,
  drawWeaponStrikePatch,
  filterDrawnWeaponStrikes,
  filterQuickDrawWeaponStrikes,
  getWeaponCarryState,
  isStrikeDrawnForAttack,
} from "@/lib/shim-sham/data/weapon-carry";
import { SHIM_SHAM_CONSUMABLES } from "@/lib/shim-sham/data/inventory";
import { buildWeaponStrikes } from "@/lib/shim-sham/rules/strikes";
import { requireLevelSnapshot } from "@/lib/shim-sham/data/progression";
import { createDefaultRuntime } from "@/lib/shim-sham/sheet/static";

describe("weapon carry", () => {
  it("tailblade and jaws are always drawn when not in cloud", () => {
    const runtime = createDefaultRuntime(8);
    expect(isStrikeDrawnForAttack(runtime, SHIM_SHAM_CONSUMABLES, "tailblade")).toBe(true);
    expect(isStrikeDrawnForAttack(runtime, SHIM_SHAM_CONSUMABLES, "jaws")).toBe(true);
  });

  it("holstered rapier is not available to strike until drawn", () => {
    const runtime = createDefaultRuntime(8);
    expect(getWeaponCarryState(runtime, SHIM_SHAM_CONSUMABLES, "rapier")).toBe("stowed");
    const weapons = buildWeaponStrikes(requireLevelSnapshot(8));
    const drawn = filterDrawnWeaponStrikes(weapons, runtime, SHIM_SHAM_CONSUMABLES);
    expect(drawn.some((w) => w.id === "rapier")).toBe(false);
    expect(drawn.some((w) => w.id === "tailblade")).toBe(true);
  });

  it("retrieving breaching gun from cloud draws it", () => {
    const runtime = {
      ...createDefaultRuntime(8),
      cloudStorage: DEFAULT_CLOUD_STORAGE,
    };
    expect(canDrawWeaponStrike(runtime, SHIM_SHAM_CONSUMABLES, "breaching-gun")).toBe(false);
    const patch = drawStrikesForInventoryItemPatch(
      { ...runtime, cloudStorage: { ...DEFAULT_CLOUD_STORAGE, equipmentIds: ["bipod-breaching-gun"] } },
      SHIM_SHAM_CONSUMABLES,
      "breaching-gun-item",
    );
    expect(patch.weaponCarry?.["breaching-gun"]).toBe("drawn");
  });

  it("only drawn weapons can be dropped", () => {
    const withRapier = (state: "stowed" | "drawn" | "dropped") => ({
      ...createDefaultRuntime(8),
      weaponCarry: { rapier: state },
    });
    const canDrop = (state: "stowed" | "drawn" | "dropped") =>
      canDropWeaponStrike(withRapier(state), SHIM_SHAM_CONSUMABLES, "rapier");
    expect(canDrop("drawn")).toBe(true);
    expect(canDrop("stowed")).toBe(false);
    expect(canDrop("dropped")).toBe(false);
  });

  it("only stowed weapons can be drawn or quick-drawn, but dropped ones can be picked up", () => {
    const weapons = buildWeaponStrikes(requireLevelSnapshot(8));
    const check = (state: "stowed" | "drawn" | "dropped") => {
      const runtime = { ...createDefaultRuntime(8), weaponCarry: { rapier: state } };
      return {
        draw: canDrawWeaponStrike(runtime, SHIM_SHAM_CONSUMABLES, "rapier"),
        quickDraw: filterQuickDrawWeaponStrikes(weapons, runtime, SHIM_SHAM_CONSUMABLES).some(
          (w) => w.id === "rapier",
        ),
        patch: drawWeaponStrikePatch(runtime, SHIM_SHAM_CONSUMABLES, "rapier")?.weaponCarry?.rapier,
      };
    };
    expect(check("stowed")).toEqual({ draw: true, quickDraw: true, patch: "drawn" });
    expect(check("drawn")).toEqual({ draw: false, quickDraw: false, patch: undefined });
    expect(check("dropped")).toEqual({ draw: false, quickDraw: false, patch: "drawn" });
  });

  describe("weapons with the Attached trait", () => {
    const withCrossbolter = (state: "stowed" | "drawn") => ({
      ...createDefaultRuntime(8),
      weaponCarry: { crossbolter: state },
    });
    const stowed = withCrossbolter("stowed");
    const drawn = withCrossbolter("drawn");
    const weapons = buildWeaponStrikes(requireLevelSnapshot(8));
    const attached = weapons.filter((w) => w.traits.includes("Attached"));

    it("cannot be drawn, sheathed or dropped on their own", () => {
      expect(attached.map((w) => w.id)).toContain("reinforced-stock");
      for (const { id } of attached) {
        expect(canDrawWeaponStrike(stowed, SHIM_SHAM_CONSUMABLES, id)).toBe(false);
        expect(canSheatheWeaponStrike(drawn, SHIM_SHAM_CONSUMABLES, id)).toBe(false);
        expect(canDropWeaponStrike(drawn, SHIM_SHAM_CONSUMABLES, id)).toBe(false);
      }
      expect(canDrawWeaponStrike(stowed, SHIM_SHAM_CONSUMABLES, "crossbolter")).toBe(true);
      expect(canSheatheWeaponStrike(drawn, SHIM_SHAM_CONSUMABLES, "crossbolter")).toBe(true);
      expect(canDropWeaponStrike(drawn, SHIM_SHAM_CONSUMABLES, "crossbolter")).toBe(true);
    });

    it("are never listed for Quick Draw", () => {
      const ids = filterQuickDrawWeaponStrikes(weapons, stowed, SHIM_SHAM_CONSUMABLES).map(
        (w) => w.id,
      );
      expect(ids).toContain("crossbolter");
      for (const { id } of attached) expect(ids).not.toContain(id);
    });

    it("are drawn along with their parent weapon", () => {
      expect(isStrikeDrawnForAttack(stowed, SHIM_SHAM_CONSUMABLES, "reinforced-stock")).toBe(false);
      const patch = drawWeaponStrikePatch(stowed, SHIM_SHAM_CONSUMABLES, "crossbolter");
      const after = { ...stowed, ...patch };
      expect(isStrikeDrawnForAttack(after, SHIM_SHAM_CONSUMABLES, "crossbolter")).toBe(true);
      expect(isStrikeDrawnForAttack(after, SHIM_SHAM_CONSUMABLES, "reinforced-stock")).toBe(true);
    });
  });
});
