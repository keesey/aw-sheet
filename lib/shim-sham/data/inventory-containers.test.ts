import { describe, expect, it } from "vitest";
import type { InventoryContainer, RuntimeState } from "@/lib/types";
import { equipmentContainer } from "@/lib/shim-sham/data/inventory-containers";
import { isStowableEquipment } from "@/lib/shim-sham/data/cloud-storage";
import {
  hideawayLimbContents,
  inventoryCloudStorageBulk,
  inventoryTotalBulk,
  SHIM_SHAM_CONSUMABLES,
  SHIM_SHAM_INVENTORY,
} from "@/lib/shim-sham/data/inventory";
import { createDefaultRuntime } from "@/lib/shim-sham/sheet/static";

function containerOf(id: string, runtime: RuntimeState): InventoryContainer {
  const item = SHIM_SHAM_INVENTORY.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`no item ${id}`);
  return equipmentContainer(item, SHIM_SHAM_INVENTORY, runtime, SHIM_SHAM_CONSUMABLES);
}

describe("equipment containers", () => {
  const runtime: RuntimeState = {
    ...createDefaultRuntime(10),
    cloudStorage: { equipmentIds: ["breaching-gun-item", "bipod-breaching-gun"], consumables: {} },
    weaponCarry: { rapier: "drawn", crossbolter: "stowed", baton: "dropped" },
  };

  it("puts armor and its upgrades, augmentations and worn gear on the Worn tab", () => {
    for (const id of [
      "tempweave",
      "jetpack",
      "force-field",
      "hideaway-limb",
      "wayfinder",
      "living-ink-tattoo",
      "infiltrator-tools",
    ]) {
      expect(containerOf(id, runtime), id).toBe("worn");
    }
  });

  it("places weapons by carry state, with attachments following their weapon", () => {
    expect(containerOf("rapier-item", runtime)).toBe("held");
    expect(containerOf("tailblade-item", runtime)).toBe("held");
    expect(containerOf("crossbolter-item", runtime)).toBe("stowed");
    expect(containerOf("reinforced-stock", runtime)).toBe("stowed");
    expect(containerOf("baton-item", runtime)).toBe("dropped");
    expect(containerOf("breaching-gun-item", runtime)).toBe("cloud");
    expect(containerOf("bipod-breaching-gun", runtime)).toBe("cloud");
    expect(containerOf("cable-line", runtime)).toBe("hideaway");
  });

  it("leaves dropped and cloud gear out of carried Bulk", () => {
    const base = { ...runtime, weaponCarry: { ...runtime.weaponCarry, crossbolter: "stowed" as const } };
    const dropped = { ...runtime, weaponCarry: { ...runtime.weaponCarry, crossbolter: "dropped" as const } };
    const carried = (r: RuntimeState) =>
      inventoryTotalBulk(SHIM_SHAM_INVENTORY, SHIM_SHAM_CONSUMABLES, r);
    // Crossbolter (2) plus its light reinforced stock.
    expect(carried(base) - carried(dropped)).toBe(2);
  });
});

describe("adventuring gear", () => {
  const base: RuntimeState = {
    ...createDefaultRuntime(10),
    cloudStorage: { equipmentIds: [], consumables: {} },
  };

  it("goes where it was last put, else its usual place", () => {
    expect(containerOf("infiltrator-tools", base)).toBe("worn");
    expect(containerOf("cable-line", base)).toBe("hideaway");
    const moved = {
      ...base,
      gearContainer: { "infiltrator-tools": "stowed" as const, "cable-line": "held" as const },
    };
    expect(containerOf("infiltrator-tools", moved)).toBe("stowed");
    expect(containerOf("cable-line", moved)).toBe("held");
  });

  it("can only be worn if wearable, and Cloud Storage wins", () => {
    expect(containerOf("cable-line", { ...base, gearContainer: { "cable-line": "worn" } })).toBe(
      "hideaway",
    );
    expect(
      containerOf("cable-line", {
        ...base,
        gearContainer: { "cable-line": "held" },
        cloudStorage: { equipmentIds: ["cable-line"], consumables: {} },
      }),
    ).toBe("cloud");
  });
});

describe("attached items", () => {
  it("can't be stowed in Cloud Storage on their own but go with their weapon", () => {
    expect(isStowableEquipment("reinforced-stock")).toBe(false);
    const runtime: RuntimeState = {
      ...createDefaultRuntime(10),
      cloudStorage: { equipmentIds: ["crossbolter-item"], consumables: {} },
    };
    expect(containerOf("reinforced-stock", runtime)).toBe("cloud");
    const empty = { ...runtime, cloudStorage: { equipmentIds: [], consumables: {} } };
    // Nine light trinkets alone round down to 0 Bulk; the Crossbolter (2) and its light
    // stock bring the total to exactly 3, so the stock must be counted.
    const withNine = (r: RuntimeState) =>
      inventoryCloudStorageBulk(SHIM_SHAM_INVENTORY, SHIM_SHAM_CONSUMABLES, {
        ...r,
        adHocItems: Array.from({ length: 9 }, (_, i) => ({
          id: `l${i}`,
          name: "Trinket",
          bulk: "L",
          container: "cloud" as const,
        })),
      });
    expect(withNine(runtime) - withNine(empty)).toBe(3);
  });
});

describe("ad hoc item containers", () => {
  const runtime = (container: InventoryContainer | undefined): RuntimeState => ({
    ...createDefaultRuntime(10),
    cloudStorage: { equipmentIds: [], consumables: {} },
    adHocItems: [{ id: "x", name: "Crate", bulk: "2", ...(container ? { container } : {}) }],
  });
  const carried = (r: RuntimeState) =>
    inventoryTotalBulk(SHIM_SHAM_INVENTORY, SHIM_SHAM_CONSUMABLES, r);
  const cloud = (r: RuntimeState) =>
    inventoryCloudStorageBulk(SHIM_SHAM_INVENTORY, SHIM_SHAM_CONSUMABLES, r);

  it("counts toward carried Bulk unless in Cloud Storage or dropped", () => {
    const stowed = carried(runtime(undefined));
    expect(carried(runtime("held"))).toBe(stowed);
    expect(carried(runtime("cloud"))).toBe(stowed - 2);
    expect(carried(runtime("dropped"))).toBe(stowed - 2);
    expect(cloud(runtime("cloud")) - cloud(runtime(undefined))).toBe(2);
  });

  it("takes Hideaway Limb room ahead of consumables", () => {
    const r: RuntimeState = {
      ...runtime(undefined),
      adHocItems: [
        { id: "a", name: "Note", bulk: "L", container: "hideaway" },
        { id: "b", name: "Key", bulk: "L", container: "hideaway" },
      ],
    };
    const contents = hideawayLimbContents(SHIM_SHAM_CONSUMABLES, r);
    const total = Object.values(contents).reduce((sum, n) => sum + n, 0);
    expect(total).toBe(8);
  });
});
