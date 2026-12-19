"use client";

import type { CSSProperties, ReactNode } from "react";
import { useRoll } from "../context/RollContext";

export function RollBonusButton({
  label,
  bonus,
  className,
  style,
  children,
  onRoll,
  disabled = false,
  endsCover = false,
  savingThrow = false,
}: {
  label: string;
  bonus: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  onRoll?: () => void;
  disabled?: boolean;
  endsCover?: boolean;
  /** Saving throw: offer Charmed Life before rolling. */
  savingThrow?: boolean;
}) {
  const { openRoll, openSave } = useRoll();

  return (
    <button
      type="button"
      className={`roll-bonus-btn${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={`Roll ${label}`}
      disabled={disabled}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled) return;
        if (onRoll) {
          onRoll();
        } else if (savingThrow) {
          openSave(label, bonus);
        } else {
          openRoll(label, bonus, { endsCover });
        }
      }}
    >
      {children}
    </button>
  );
}
