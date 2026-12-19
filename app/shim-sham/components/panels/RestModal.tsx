"use client";

import { useEffect, useState } from "react";
import {
  hasMeyelsMelody,
  meyelsMelodyRestHealing,
  MEYELS_MELODY_URL,
} from "@/lib/shim-sham/rules/meyels-melody";
import { AonLink } from "../AonLink";

export function RestModal({
  level,
  conModifier,
  onConfirm,
  onClose,
}: {
  level: number;
  conModifier: number;
  onConfirm: (music: boolean) => void;
  onClose: () => void;
}) {
  const [music, setMusic] = useState(false);
  const melody = hasMeyelsMelody(level);
  const heal = Math.max(1, conModifier) * level + meyelsMelodyRestHealing(level, music);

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
      <div className="panel-sheet rest-modal" role="dialog" aria-label="Rest">
        <div className="panel-header">
          <strong>Rest for 8 hours?</strong>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="panel-body rest-modal__body">
          <p className="rest-modal__hint">
            Heals {heal} HP, resets daily abilities, and clears panache.
          </p>
          {melody ? (
            <label className="rest-modal__option">
              <input
                type="checkbox"
                checked={music}
                onChange={(event) => setMusic(event.target.checked)}
              />
              <span>
                Listening to music (
                <AonLink href={MEYELS_MELODY_URL}>Meyel&rsquo;s Melody</AonLink>: +{level} HP)
              </span>
            </label>
          ) : null}
          <div className="rest-modal__actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onConfirm(music)}>
              Rest
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
