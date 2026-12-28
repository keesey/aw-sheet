/** − qty + stepper used on inventory rows (batteries, chem tank, ammo). */
export function InventoryCounter({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max?: number;
  /** Omit to show the count read-only. */
  onChange?: (delta: number) => void;
  label: string;
}) {
  const qty = (
    <span className="inventory-item__qty" title={label}>
      {max == null ? value : `${value}/${max}`}
    </span>
  );
  if (!onChange) return qty;
  return (
    <>
      <button
        type="button"
        className="btn btn-icon"
        aria-label={`${label}: one fewer`}
        disabled={value <= 0}
        onClick={() => onChange(-1)}
      >
        −
      </button>
      {qty}
      <button
        type="button"
        className="btn btn-icon"
        aria-label={`${label}: one more`}
        disabled={max != null && value >= max}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </>
  );
}
