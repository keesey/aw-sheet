import type { InventoryContainer } from "@/lib/types";
import { INVENTORY_CONTAINERS } from "@/lib/shim-sham/data/containers";

export function inventoryTabId(container: InventoryContainer): string {
  return `inventory-tab-${container}`;
}

export function inventoryTabPanelId(container: InventoryContainer): string {
  return `inventory-tabpanel-${container}`;
}

export function InventoryTabs({
  active,
  counts,
  onSelect,
}: {
  active: InventoryContainer;
  /** Number of entries listed in each container. */
  counts: Record<InventoryContainer, number>;
  onSelect: (container: InventoryContainer) => void;
}) {
  const ids = INVENTORY_CONTAINERS.map((container) => container.id);
  return (
    <div className="inventory-tabs" role="tablist" aria-label="Containers">
      {INVENTORY_CONTAINERS.map(({ id, label }) => {
        const selected = id === active;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={inventoryTabId(id)}
            aria-selected={selected}
            aria-controls={inventoryTabPanelId(id)}
            tabIndex={selected ? 0 : -1}
            className={`inventory-tab${selected ? " inventory-tab--active" : ""}`}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const step = event.key === "ArrowRight" ? 1 : -1;
              const next = ids[(ids.indexOf(id) + step + ids.length) % ids.length]!;
              onSelect(next);
              document.getElementById(inventoryTabId(next))?.focus();
            }}
          >
            {label}
            <span className="inventory-tab__count">{counts[id]}</span>
          </button>
        );
      })}
    </div>
  );
}
