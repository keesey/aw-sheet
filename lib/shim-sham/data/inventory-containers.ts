import type {
  AdHocInventoryItem,
  Consumable,
  InventoryContainer,
  InventoryItem,
  RuntimeState,
} from "@/lib/types";
import { isEquipmentInCloudStorage, normalizeCloudStorage } from "@/lib/shim-sham/data/cloud-storage";
import { DEFAULT_AD_HOC_CONTAINER } from "@/lib/shim-sham/data/containers";
import {
  getWeaponCarryState,
  primaryStrikeIdForInventoryItem,
} from "@/lib/shim-sham/data/weapon-carry";

/** Upgrades and attachments: item id → the item they're fitted to (they go where it goes). */
export const UPGRADE_PARENT_ITEM: Record<string, string> = {
  jetpack: "tempweave",
  "force-field": "tempweave",
  "flaming-module-rapier": "rapier-item",
  "shock-module-rapier": "rapier-item",
  "bipod-breaching-gun": "breaching-gun-item",
  "reinforced-stock": "crossbolter-item",
};

type ContainerRuntime = Pick<
  RuntimeState,
  "weaponCarry" | "cloudStorage" | "consumables" | "gearContainer"
>;

/**
 * Which container a piece of equipment is in. Cloud Storage wins; upgrades follow the
 * item they're fitted to; weapons go by carry state (drawn → held, stowed → stowed,
 * dropped → dropped); adventuring gear goes where it was last put, else its usual
 * `container`; armor, augmentations and worn items are worn; the rest is stowed.
 */
export function equipmentContainer(
  item: InventoryItem,
  items: InventoryItem[],
  runtime: ContainerRuntime,
  consumableCatalog: Consumable[],
): InventoryContainer {
  const cloud = normalizeCloudStorage(runtime, consumableCatalog);
  if (isEquipmentInCloudStorage(cloud, item.id)) return "cloud";

  const parentId = UPGRADE_PARENT_ITEM[item.id];
  const parent = parentId ? items.find((candidate) => candidate.id === parentId) : undefined;
  if (parent) return equipmentContainer(parent, items, runtime, consumableCatalog);

  const strikeId = primaryStrikeIdForInventoryItem(item.id);
  if (strikeId) {
    const state = getWeaponCarryState(runtime, consumableCatalog, strikeId);
    if (state === "cloud") return "cloud";
    if (state === "drawn") return "held";
    if (state === "dropped") return "dropped";
    return "stowed";
  }

  if (item.equipmentGroup === "adventuring-gear") {
    const placed = runtime.gearContainer?.[item.id];
    if (placed && (placed !== "worn" || item.wearable)) return placed;
  }
  if (item.container) return item.container;
  switch (item.equipmentGroup) {
    case "armor":
    case "augmentation":
    case "worn":
      return "worn";
    default:
      return "stowed";
  }
}

export function adHocItemContainer(item: AdHocInventoryItem): InventoryContainer {
  return item.container ?? DEFAULT_AD_HOC_CONTAINER;
}
