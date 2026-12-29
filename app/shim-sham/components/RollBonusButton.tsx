"use client";

import type { CSSProperties, ReactNode } from "react";
import type { SaveId } from "@/lib/types";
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
  savingThrow,
  reducesSickened,
}: {
  label: string;
  bonus: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  onRoll?: () => void;
  disabled?: boolean;
  endsCover?: boolean;
  /** Saving throw: offer Charmed Life before rolling, and ask for the result after. */
  savingThrow?: SaveId;
  /** Saving throw: a success reduces sickened (Retch). */
  reducesSickened?: boolean;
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
          openSave({ saveId: savingThrow, label, bonus, reducesSickened });
        } else {
          openRoll(label, bonus, { endsCover });
        }
      }}
    >
      {children}
    </button>
  );
}
