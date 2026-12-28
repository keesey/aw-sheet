import type { ReactNode } from "react";
import { formatBulkLabel } from "@/lib/shim-sham/data/bulk";
import { AonLink } from "../AonLink";

/** One inventory row: name (linked), optional notes and traits, Bulk, and controls. */
export function InventoryEquipmentItem({
  item,
  controls,
}: {
  item: {
    name: string;
    bulk: string;
    url?: string;
    traits?: string[];
    notes?: string;
    indented?: boolean;
  };
  controls?: ReactNode;
}) {
  return (
    <div
      className={`inventory-item${controls ? " inventory-item--controls" : ""}${
        item.indented ? " inventory-item--indented" : ""
      }`}
    >
      <div className="inventory-item__details">
        <span className="inventory-item__name">
          {item.url ? <AonLink href={item.url}>{item.name}</AonLink> : item.name}
          {item.notes && <span className="inventory-item__notes"> — {item.notes}</span>}
        </span>
        {item.traits && item.traits.length > 0 && (
          <div className="strike-traits">{item.traits.join(" · ")}</div>
        )}
      </div>
      <span className="inventory-item__bulk">{formatBulkLabel(item.bulk)}</span>
      {controls ? <div className="inventory-item__controls">{controls}</div> : null}
    </div>
  );
}
