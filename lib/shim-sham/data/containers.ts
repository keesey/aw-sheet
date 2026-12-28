import type { InventoryContainer } from "@/lib/types";

/** Inventory tabs, in display order. */
export const INVENTORY_CONTAINERS: { id: InventoryContainer; label: string }[] = [
  { id: "held", label: "Held" },
  { id: "worn", label: "Worn" },
  { id: "stowed", label: "Stowed" },
  { id: "hideaway", label: "Hideaway Limb" },
  { id: "cloud", label: "Cloud Storage" },
  { id: "dropped", label: "Dropped" },
];

/** Containers whose contents count toward carried Bulk. */
export function isCarriedContainer(container: InventoryContainer): boolean {
  return container !== "cloud" && container !== "dropped";
}

/** Where ad hoc items go when no container is set. */
export const DEFAULT_AD_HOC_CONTAINER: InventoryContainer = "stowed";

export function isInventoryContainer(value: unknown): value is InventoryContainer {
  return INVENTORY_CONTAINERS.some((container) => container.id === value);
}
