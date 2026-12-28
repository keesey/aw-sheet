import type { AdHocInventoryItem, InventoryContainer } from "@/lib/types";
import { compareByName } from "@/lib/shim-sham/sort";
import { formatBulkLabel } from "@/lib/shim-sham/data/bulk";
import { INVENTORY_CONTAINERS } from "@/lib/shim-sham/data/containers";
import type { SaveFn } from "../../types";
import { AonLink } from "../AonLink";

export function AdHocItemsList({
  items,
  save,
}: {
  items: AdHocInventoryItem[];
  save: SaveFn;
}) {
  const sortedItems = [...items].sort(compareByName);

  const removeItem = (id: string) => {
    void save((runtime) => ({
      adHocItems: runtime.adHocItems.filter((item) => item.id !== id),
    }));
  };

  const moveItem = (id: string, container: InventoryContainer) => {
    void save((runtime) => ({
      adHocItems: runtime.adHocItems.map((item) =>
        item.id === id ? { ...item, container } : item,
      ),
    }));
  };

  return (
    <>
      {sortedItems.map((item) => (
        <div key={item.id} className="inventory-item inventory-item--controls">
          <div className="inventory-item__details">
            {item.url ? <AonLink href={item.url}>{item.name}</AonLink> : item.name}
          </div>
          <span className="inventory-item__bulk">{formatBulkLabel(item.bulk)}</span>
          <div className="inventory-item__controls">
            <select
              className="ad-hoc-form__input inventory-item__move"
              value={item.container ?? "stowed"}
              aria-label={`Move ${item.name} to`}
              onChange={(event) => moveItem(item.id, event.target.value as InventoryContainer)}
            >
              {INVENTORY_CONTAINERS.map((container) => (
                <option key={container.id} value={container.id}>
                  {container.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
