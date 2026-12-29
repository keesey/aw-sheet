import type { Consumable, InventoryItem, RuntimeState } from "@/lib/types";
import { bulkToUnits, normalizeAdHocItems, totalBulk } from "@/lib/shim-sham/data/bulk";
import {
  carriedConsumableCount,
  normalizeCloudStorage,
  stowedConsumableCount,
} from "@/lib/shim-sham/data/cloud-storage";
import { isCarriedContainer } from "@/lib/shim-sham/data/containers";
import { adHocItemContainer, equipmentContainer } from "@/lib/shim-sham/data/inventory-containers";

import { AON, AONP } from "@/lib/shim-sham/aon";
import { compareByName } from "@/lib/shim-sham/sort";
export const SHIM_SHAM_AMMUNITION = {
  battery: { bulk: "—" },
  chemTank: { bulk: "—" },
  breachingGun: { bulk: "—", magazineMax: 3 },
  crossbolter: { bulk: "—", magazineMax: 1 },
  projectile: { bulk: "—" },
} as const;

export const SHIM_SHAM_INVENTORY: InventoryItem[] = [
  {
    id: "tempweave",
    name: "Tempweave (Advanced)",
    bulk: "1",
    url: `${AON}/equipment/armor/11-tempweave`,
    traits: ["Tech"],
    equipmentGroup: "armor",
  },
  {
    id: "jetpack",
    name: "Jetpack (Commercial)",
    bulk: "L",
    url: `${AON}/treasure/59-jetpack`,
    traits: ["Tech"],
    equipmentGroup: "armor",
    indented: true,
  },
  {
    id: "force-field",
    name: "Force Field (Tactical)",
    bulk: "—",
    url: `${AON}/treasure/57-force-field`,
    traits: ["Tech"],
    equipmentGroup: "armor",
    indented: true,
  },
  {
    id: "tailblade-item",
    name: "Tailblade (Advanced)",
    bulk: "L",
    url: `${AON}/equipment/weapons/29-tailblade`,
    traits: ["Agile", "Analog", "Finesse", "Free-hand"],
    equipmentGroup: "weapon",
  },
  {
    id: "rapier-item",
    name: "Nano-Edge Rapier (Superior)",
    bulk: "1",
    url: `${AON}/equipment/weapons/17-nano-edge-rapier`,
    traits: ["Analog", "Deadly d8", "Disarm", "Finesse"],
    equipmentGroup: "weapon",
  },
  {
    id: "flaming-module-rapier",
    name: "Flaming Module (Commercial)",
    bulk: "—",
    url: `${AON}/treasure/69-flaming-module`,
    traits: ["Fire", "Magical", "Tech"],
    equipmentGroup: "weapon",
    indented: true,
  },
  {
    id: "shock-module-rapier",
    name: "Shock Module (Commercial)",
    bulk: "—",
    url: `${AON}/treasure/77-shock-module`,
    traits: ["Electricity", "Magical", "Tech"],
    equipmentGroup: "weapon",
    indented: true,
  },
  {
    id: "baton-item",
    name: "Baton (Tactical)",
    bulk: "L",
    url: `${AON}/equipment/weapons/2-baton`,
    traits: ["Analog", "Finesse", "Nonlethal", "Parry"],
    equipmentGroup: "weapon",
  },
  {
    id: "zero-pistol-item",
    name: "Zero Pistol (Advanced)",
    bulk: "L",
    url: `${AON}/equipment/weapons/48-zero-pistol`,
    traits: ["Tech"],
    equipmentGroup: "weapon",
  },
  {
    id: "breaching-gun-item",
    name: "Breaching Gun (Advanced)",
    bulk: "1",
    url: `${AON}/equipment/weapons/52-breaching-gun`,
    traits: ["Analog", "Concussive", "Kickback", "Ranged Shove", "Razing"],
    equipmentGroup: "weapon",
  },
  {
    id: "bipod-breaching-gun",
    name: "Bipod (Tactical)",
    bulk: "1",
    url: `${AON}/treasure/65-bipod`,
    traits: ["Tech"],
    equipmentGroup: "weapon",
    indented: true,
  },
  {
    id: "crossbolter-item",
    name: "Crossbolter (Advanced)",
    bulk: "2",
    url: `${AON}/equipment/weapons/39-crossbolter`,
    traits: ["Analog"],
    equipmentGroup: "weapon",
  },
  {
    id: "reinforced-stock",
    name: "Reinforced Stock (Advanced)",
    bulk: "L",
    url: `${AONP}/Weapons.aspx?ID=187`,
    traits: ["Analog", "Attached", "Finesse"],
    equipmentGroup: "weapon",
    indented: true,
  },
  {
    id: "battle-ribbon-item",
    name: "Battle Ribbon (Advanced)",
    bulk: "L",
    url: `${AON}/equipment/weapons/9-battle-ribbon`,
    traits: ["Analog", "Disarm", "Finesse", "Nonlethal", "Reach", "Trip"],
    equipmentGroup: "weapon",
  },
  {
    id: "hideaway-limb",
    name: "Hideaway Limb (Tactical)",
    bulk: "—",
    url: `${AON}/treasure/135-hideaway-limb`,
    traits: ["Tech"],
    equipmentGroup: "augmentation",
  },
  {
    id: "cardiac-accelerator-item",
    name: "Cardiac Accelerator",
    bulk: "—",
    url: `${AON}/treasure/130-cardiac-accelerator`,
    traits: ["Tech"],
    equipmentGroup: "augmentation",
  },
  {
    id: "infiltrator-tools",
    name: "Infiltrator's Toolkit (Commercial)",
    bulk: "L",
    url: `${AON}/treasure/20`,
    equipmentGroup: "adventuring-gear",
    container: "worn",
    wearable: true,
  },
  {
    id: "cable-line",
    name: "Cable Line (Commercial)",
    bulk: "—",
    url: `${AON}/treasure/3-cable-line`,
    equipmentGroup: "adventuring-gear",
    container: "hideaway",
  },
  {
    id: "wayfinder",
    name: "Wayfinder",
    bulk: "—",
    url: `${AONP}/Equipment.aspx?ID=3117`,
    traits: ["Invested", "Magical"],
    equipmentGroup: "worn",
  },
  {
    id: "living-ink-tattoo",
    name: "Living Ink Tattoo",
    bulk: "—",
    url: `${AON}/treasure/335-living-ink-tattoo`,
    traits: ["Magical", "Magitech"],
    equipmentGroup: "worn",
  },
  {
    id: "adaptine-gel",
    name: "Adaptine Weapon Gel",
    bulk: "—",
    equipmentGroup: "valuable",
  },
  {
    id: "thermal-dynafan",
    name: "Thermal Dynafan",
    bulk: "—",
    url: `${AON}/equipment/weapons/34-thermal-dynafan`,
    equipmentGroup: "valuable",
  },
];

export const SHIM_SHAM_CONSUMABLES: Consumable[] = [
  {
    id: "medpatch-advanced",
    name: "Medpatch (Advanced)",
    url: `${AON}/treasure/35-medpatch`,
    quantity: 1,
    bulk: "L",
    group: "medical",
  },
  {
    id: "medpatch-tactical",
    name: "Medpatch (Tactical)",
    url: `${AON}/treasure/35-medpatch`,
    quantity: 10,
    bulk: "L",
    group: "medical",
  },
  {
    id: "medpatch-commercial",
    name: "Medpatch (Commercial)",
    url: `${AON}/treasure/35-medpatch`,
    quantity: 8,
    bulk: "L",
    group: "medical",
  },
  {
    id: "celebrity-serum",
    name: "Celebrity Serum",
    url: `${AON}/treasure/38-celebrity-serum`,
    quantity: 4,
    bulk: "L",
    group: "medical",
  },
  {
    id: "incendiary-grenade",
    name: "Incendiary Grenade (Commercial)",
    url: `${AON}/treasure/104-incendiary-grenade`,
    quantity: 1,
    bulk: "L",
    group: "grenade",
  },
  {
    id: "hypopen-commercial",
    name: "Hypopen (Commercial)",
    url: `${AON}/treasure/36-hypopen`,
    quantity: 4,
    bulk: "L",
    group: "medical",
  },
];

const EQUIPMENT_GROUP_ORDER = [
  "armor",
  "weapon",
  "augmentation",
  "worn",
  "adventuring-gear",
  "valuable",
] as const;

const EQUIPMENT_GROUP_LABELS: Record<(typeof EQUIPMENT_GROUP_ORDER)[number], string> = {
  armor: "Armor",
  weapon: "Weapons",
  augmentation: "Augmentations",
  worn: "Worn Items",
  "adventuring-gear": "Adventuring Gear",
  valuable: "Valuables",
};

export function getEquipmentGroups(items: InventoryItem[]) {
  return EQUIPMENT_GROUP_ORDER.map((group) => ({
    id: group,
    label: EQUIPMENT_GROUP_LABELS[group],
    items: sortWithUpgradesUnderParent(items.filter((item) => item.equipmentGroup === group)),
  })).filter((group) => group.items.length > 0);
}

/**
 * Sorts top-level items by name, keeping each indented upgrade directly under the
 * top-level item it follows in catalog order (upgrades themselves sorted by name).
 */
function sortWithUpgradesUnderParent(items: InventoryItem[]): InventoryItem[] {
  const families: { parent: InventoryItem; upgrades: InventoryItem[] }[] = [];
  for (const item of items) {
    const current = families[families.length - 1];
    if (item.indented && current) {
      current.upgrades.push(item);
    } else {
      families.push({ parent: item, upgrades: [] });
    }
  }
  return families
    .sort((a, b) => compareByName(a.parent, b.parent))
    .flatMap(({ parent, upgrades }) => [parent, ...upgrades.sort(compareByName)]);
}

type InventoryRuntime = Pick<
  RuntimeState,
  | "consumables"
  | "consumablesAcquired"
  | "batteries"
  | "chemTankCharges"
  | "adHocItems"
  | "cloudStorage"
  | "weaponCarry"
  | "gearContainer"
>;

export const HIDEAWAY_LIMB_ID = "hideaway-limb";

type HideawayRuntime = Pick<RuntimeState, "consumables" | "consumablesAcquired" | "cloudStorage"> &
  Partial<Pick<RuntimeState, "adHocItems" | "weaponCarry" | "gearContainer">>;

/** House rule: the Hideaway Limb holds up to 1 Bulk (10 light items), which still counts as carried. */
const HIDEAWAY_LIMB_CAPACITY_UNITS = 1;

/**
 * Consumables that go in the Hideaway Limb, in fill order. `max` caps how many of
 * that consumable go in (the rest are carried elsewhere).
 */
const HIDEAWAY_LIMB_CONSUMABLES: { id: string; max?: number }[] = [
  { id: "celebrity-serum", max: 2 },
  { id: "medpatch-advanced" },
  { id: "hypopen-commercial", max: 1 },
  { id: "medpatch-tactical", max: 4 },
  { id: "medpatch-commercial" },
];

/**
 * Carried consumables held in the Hideaway Limb (consumable id → count). Fills in
 * `HIDEAWAY_LIMB_CONSUMABLES` order with as many carried items as fit, up to each cap.
 */
export function hideawayLimbContents(
  consumableCatalog: Consumable[],
  runtime: HideawayRuntime,
): Record<string, number> {
  const cloud = normalizeCloudStorage(runtime, consumableCatalog);
  // Work in tenths of Bulk so light items add up exactly. Ad hoc items put in the
  // Hideaway Limb take their room first.
  let room =
    Math.round(HIDEAWAY_LIMB_CAPACITY_UNITS * 10) -
    hideawayAdHocTenths(runtime.adHocItems) -
    hideawayEquipmentTenths(runtime, consumableCatalog);
  const contents: Record<string, number> = {};
  for (const { id, max } of HIDEAWAY_LIMB_CONSUMABLES) {
    const consumable = consumableCatalog.find((c) => c.id === id);
    if (!consumable) continue;
    const size = Math.round(bulkToUnits(consumable.bulk) * 10);
    const available = Math.min(carriedConsumableCount(consumable, runtime, cloud), max ?? Infinity);
    const count = size > 0 ? Math.min(available, Math.floor(room / size)) : available;
    if (count <= 0) continue;
    contents[id] = count;
    room -= count * size;
  }
  return contents;
}

/** Equipment kept in the Hideaway Limb (and not in Cloud Storage), in tenths of Bulk. */
function hideawayEquipmentTenths(
  runtime: HideawayRuntime,
  consumableCatalog: Consumable[],
): number {
  return SHIM_SHAM_INVENTORY.filter(
    (item) =>
      equipmentContainer(item, SHIM_SHAM_INVENTORY, runtime, consumableCatalog) === "hideaway",
  ).reduce((total, item) => total + Math.round(bulkToUnits(item.bulk) * 10), 0);
}

function hideawayAdHocTenths(items: RuntimeState["adHocItems"] | undefined): number {
  return normalizeAdHocItems(items)
    .filter((item) => adHocItemContainer(item) === "hideaway")
    .reduce((total, item) => total + Math.round(bulkToUnits(item.bulk) * 10), 0);
}

/**
 * Room left in the Hideaway Limb for gear and ad hoc items, in Bulk (consumables give
 * way to them).
 */
export function hideawayLimbRoomForItems(runtime: HideawayRuntime): number {
  return (
    Math.max(
      0,
      HIDEAWAY_LIMB_CAPACITY_UNITS * 10 -
        hideawayAdHocTenths(runtime.adHocItems) -
        hideawayEquipmentTenths(runtime, SHIM_SHAM_CONSUMABLES),
    ) / 10
  );
}

/** Bulk of everything in the Hideaway Limb (consumables and ad hoc items). */
export function hideawayLimbBulk(
  consumableCatalog: Consumable[],
  runtime: HideawayRuntime,
): number {
  const contents = hideawayLimbContents(consumableCatalog, runtime);
  const consumableTenths = consumableCatalog.reduce(
    (total, c) => total + (contents[c.id] ?? 0) * Math.round(bulkToUnits(c.bulk) * 10),
    0,
  );
  return (
    (consumableTenths +
      hideawayAdHocTenths(runtime.adHocItems) +
      hideawayEquipmentTenths(runtime, consumableCatalog)) /
    10
  );
}

export const HIDEAWAY_LIMB_CAPACITY = HIDEAWAY_LIMB_CAPACITY_UNITS;

/**
 * One bulk entry per carried item (held, worn, stowed or in the Hideaway Limb):
 * equipment, remaining consumables, batteries, chem tank and ad hoc items.
 */
function inventoryBulkItems(
  equipment: InventoryItem[],
  consumableCatalog: Consumable[],
  runtime: InventoryRuntime,
): { bulk: string }[] {
  const cloud = normalizeCloudStorage(runtime, consumableCatalog);
  const items: { bulk: string }[] = equipment.filter((item) =>
    isCarriedContainer(equipmentContainer(item, equipment, runtime, consumableCatalog)),
  );

  for (const consumable of consumableCatalog) {
    const remaining = carriedConsumableCount(consumable, runtime, cloud);
    for (let i = 0; i < remaining; i++) {
      items.push({ bulk: consumable.bulk });
    }
  }

  for (const _battery of runtime.batteries) {
    items.push({ bulk: SHIM_SHAM_AMMUNITION.battery.bulk });
  }

  items.push({ bulk: SHIM_SHAM_AMMUNITION.chemTank.bulk });

  for (const item of normalizeAdHocItems(runtime.adHocItems)) {
    if (isCarriedContainer(adHocItemContainer(item))) items.push({ bulk: item.bulk });
  }

  return items;
}

export function inventoryTotalBulk(
  equipment: InventoryItem[],
  consumableCatalog: Consumable[],
  runtime: InventoryRuntime,
): number {
  return totalBulk(inventoryBulkItems(equipment, consumableCatalog, runtime));
}

function inventoryCloudStorageBulkItems(
  equipment: InventoryItem[],
  consumableCatalog: Consumable[],
  runtime: InventoryRuntime,
): { bulk: string }[] {
  const cloud = normalizeCloudStorage(runtime, consumableCatalog);
  const items: { bulk: string }[] = equipment
    .filter(
      (item) => equipmentContainer(item, equipment, runtime, consumableCatalog) === "cloud",
    )
    .map((item) => ({ bulk: item.bulk }));

  for (const consumable of consumableCatalog) {
    const stowed = stowedConsumableCount(cloud, consumable.id);
    for (let i = 0; i < stowed; i++) {
      items.push({ bulk: consumable.bulk });
    }
  }

  for (const item of normalizeAdHocItems(runtime.adHocItems)) {
    if (adHocItemContainer(item) === "cloud") items.push({ bulk: item.bulk });
  }

  return items;
}

/** Bulk of gear stowed in party Cloud Storage (same rounding as carried bulk). */
export function inventoryCloudStorageBulk(
  equipment: InventoryItem[],
  consumableCatalog: Consumable[],
  runtime: InventoryRuntime,
): number {
  return totalBulk(inventoryCloudStorageBulkItems(equipment, consumableCatalog, runtime));
}
