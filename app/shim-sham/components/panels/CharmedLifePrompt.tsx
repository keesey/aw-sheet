"use client";

import { useEffect } from "react";
import { CHARMED_LIFE_BONUS } from "@/lib/shim-sham/rules/charmed-life";
import { formatSigned } from "../../ui/format";
import { AonLink } from "../AonLink";

/** Asked before any saving throw once Shim Sham has Charmed Life. */
export function CharmedLifePrompt({
  label,
  bonus,
  onChoose,
  onClose,
}: {
  label: string;
  bonus: number;
  onChoose: (useCharmedLife: boolean) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <>
      <div className="panel-overlay" onClick={onClose} aria-hidden />
      <div className="panel-sheet charmed-life-prompt" role="dialog" aria-label={`${label} save`}>
        <div className="panel-header">
          <strong>{label}</strong>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="panel-body charmed-life-prompt__body">
          <p className="charmed-life-prompt__hint">
            Use{" "}
            <AonLink href="https://2e.aonprd.com/Feats.aspx?ID=6138">Charmed Life</AonLink>?
            Spend your reaction for +{CHARMED_LIFE_BONUS}; succeed and gain panache.
          </p>
          <div className="charmed-life-prompt__actions">
            <button type="button" className="btn" onClick={() => onChoose(false)}>
              Roll normally {formatSigned(bonus)}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onChoose(true)}>
              Charmed Life {formatSigned(bonus)}{" "}
              <span className="action-combat-bonus">+{CHARMED_LIFE_BONUS}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
