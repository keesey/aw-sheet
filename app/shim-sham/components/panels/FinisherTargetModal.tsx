"use client";

import { useEffect } from "react";
import { FINISHER_TARGETS, type FinisherTarget } from "@/lib/shim-sham/rules/targeting-finisher";

/** Asked before the Strike of a Targeting Finisher. */
export function FinisherTargetModal({
  title,
  onChoose,
  onClose,
}: {
  title: string;
  onChoose: (target: FinisherTarget) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <>
      <div className="panel-overlay" onClick={onClose} aria-hidden />
      <div className="panel-sheet reload-weapon-modal" role="dialog" aria-label={title}>
        <div className="panel-header">
          <strong>{title}</strong>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="panel-body reload-weapon-modal__body">
          <p className="reload-weapon-modal__hint">Choose a target.</p>
          <ul className="reload-weapon-list">
            {FINISHER_TARGETS.map(({ id, label, effect }) => (
              <li key={id}>
                <button
                  type="button"
                  className="reload-weapon-list__item"
                  onClick={() => onChoose(id)}
                >
                  <span className="reload-weapon-list__name">{label}</span>
                  <span className="reload-weapon-list__mag">{effect}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
