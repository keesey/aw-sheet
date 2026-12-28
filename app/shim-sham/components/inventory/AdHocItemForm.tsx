"use client";

import { useMemo, useState } from "react";
import type { InventoryContainer } from "@/lib/types";
import { bulkSelectOptions, bulkToUnits } from "@/lib/shim-sham/data/bulk";
import { INVENTORY_CONTAINERS } from "@/lib/shim-sham/data/containers";
import type { SaveFn } from "../../types";
import { AonLink } from "../AonLink";

export function AdHocItemForm({
  maxBulk,
  container,
  onContainerChange,
  roomError,
  save,
}: {
  maxBulk: number;
  container: InventoryContainer;
  onContainerChange: (container: InventoryContainer) => void;
  /** Why an item of this Bulk (in Bulk units) can't go in the container, or null if it fits. */
  roomError: (container: InventoryContainer, addedUnits: number) => string | null;
  save: SaveFn;
}) {
  const bulkOptions = useMemo(() => bulkSelectOptions(maxBulk), [maxBulk]);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [bulk, setBulk] = useState("—");
  const [error, setError] = useState<string | null>(null);

  const addItem = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Name is required.");
      return;
    }
    const noRoom = roomError(container, bulkToUnits(bulk));
    if (noRoom) {
      setError(noRoom);
      return;
    }
    const trimmedLink = link.trim();
    void save((runtime) => ({
      adHocItems: [
        ...runtime.adHocItems,
        {
          id: crypto.randomUUID(),
          name: trimmedName,
          bulk,
          ...(trimmedLink ? { url: trimmedLink } : {}),
          container,
        },
      ],
    }));
    setName("");
    setLink("");
    setBulk("—");
    setError(null);
  };

  return (
    <div className="inventory-ad-hoc-footer">
      <div className="action-group-title">Add Ad Hoc Item</div>
      <form
        className="ad-hoc-form"
        onSubmit={(event) => {
          event.preventDefault();
          addItem();
        }}
      >
        <label className="ad-hoc-form__field ad-hoc-form__field--wide">
          <span className="ad-hoc-form__label">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Item name"
            className="ad-hoc-form__input"
            required
          />
        </label>
        <label className="ad-hoc-form__field ad-hoc-form__field--wide">
          <span className="ad-hoc-form__label">Link</span>
          <input
            type="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            placeholder="Optional AoN URL"
            className="ad-hoc-form__input"
          />
        </label>
        <label className="ad-hoc-form__field ad-hoc-form__field--bulk">
          <span className="ad-hoc-form__label">Bulk</span>
          <select
            value={bulk}
            onChange={(event) => setBulk(event.target.value)}
            className="ad-hoc-form__input ad-hoc-form__select"
            aria-describedby="ad-hoc-bulk-help"
          >
            {bulkOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="ad-hoc-form__field ad-hoc-form__field--container">
          <span className="ad-hoc-form__label">Container</span>
          <select
            value={container}
            onChange={(event) => onContainerChange(event.target.value as InventoryContainer)}
            className="ad-hoc-form__input"
          >
            {INVENTORY_CONTAINERS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="btn btn-icon ad-hoc-form__submit"
          aria-label="Add ad hoc item"
        >
          +
        </button>
        <p id="ad-hoc-bulk-help" className="ad-hoc-form__help">
          <AonLink href="https://2e.aonsrd.com/rules/179-bulk-values">Bulk values</AonLink>
          {" "}up to {maxBulk} for this character.
        </p>
        {error ? <p className="ad-hoc-form__error">{error}</p> : null}
      </form>
    </div>
  );
}
