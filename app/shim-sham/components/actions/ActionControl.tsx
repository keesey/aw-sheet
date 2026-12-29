import { useState } from "react";
import { getActiveCondition, removeCondition } from "@/lib/shim-sham/rules/conditions";
import type { CharacterAction, CoverLevel, RuntimeState } from "@/lib/types";
import { formatSignedBonus } from "@/lib/shim-sham/rules/skills";
import type { StrikesOpenOptions } from "@/lib/shim-sham/rules/strike-open-options";
import type { StrikeFinisher } from "@/lib/shim-sham/rules/targeting-finisher";
import type { SaveFn } from "../../types";
import { ActionToggle } from "../ActionToggle";
import { RollBonusButton } from "../RollBonusButton";
import { MaskIcon } from "../icons/MaskIcon";
import { PauseIcon } from "../icons/PauseIcon";
import { PlayIcon } from "../icons/PlayIcon";
import { FinisherTargetModal } from "../panels/FinisherTargetModal";
import { ReloadWeaponModal } from "../panels/ReloadWeaponModal";
import { WeaponCarryModal, type WeaponCarryModalMode } from "../panels/WeaponCarryModal";
import type { WeaponStrike } from "@/lib/types";

function ReloadActionControl({
  runtime,
  disabled,
  save,
}: {
  runtime: RuntimeState;
  disabled: boolean;
  save: SaveFn;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="btn action-reload__open"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Choose weapon…
      </button>
      {open ? (
        <ReloadWeaponModal
          runtime={runtime}
          disabled={disabled}
          save={save}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function TakeCoverButtons({
  cover,
  disabled,
  onSelect,
}: {
  cover: CoverLevel;
  disabled: boolean;
  onSelect: (cover: CoverLevel) => void;
}) {
  return (
    <div className="action-cover-btns">
      <button
        type="button"
        className={`btn btn-icon action-cover-btn${cover === "standard" ? " action-cover-btn--active" : ""}`}
        disabled={disabled}
        aria-pressed={cover === "standard"}
        aria-label="Standard cover (+2 AC)"
        onClick={() => onSelect(cover === "standard" ? "none" : "standard")}
      >
        +2
      </button>
      <button
        type="button"
        className={`btn btn-icon action-cover-btn${cover === "greater" ? " action-cover-btn--active" : ""}`}
        disabled={disabled}
        aria-pressed={cover === "greater"}
        aria-label="Greater cover (+4 AC)"
        onClick={() => onSelect(cover === "greater" ? "none" : "greater")}
      >
        +4
      </button>
    </div>
  );
}

function WeaponCarryActionControl({
  mode,
  weapons,
  runtime,
  disabled,
  save,
}: {
  mode: WeaponCarryModalMode;
  weapons: WeaponStrike[];
  runtime: RuntimeState;
  disabled: boolean;
  save: SaveFn;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="btn action-reload__open"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Choose…
      </button>
      {open ? (
        <WeaponCarryModal
          mode={mode}
          weapons={weapons}
          runtime={runtime}
          disabled={disabled}
          save={save}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

/** Targeting Finisher: choose the body part, then the Strike. */
function TargetingFinisherControl({
  name,
  disabled,
  onChoose,
}: {
  name: string;
  disabled: boolean;
  onChoose: (finisher: StrikeFinisher) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="btn btn-icon action-row__icon-btn"
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-label="Choose target"
      >
        <MaskIcon className="rapier-icon" />
      </button>
      {open ? (
        <FinisherTargetModal
          title={name}
          onChoose={(target) => {
            setOpen(false);
            onChoose({ name, target });
          }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

export function ActionControl({
  action,
  runtime,
  weapons,
  ffUsesLeft,
  disabled,
  save,
  onOpenStrikes,
  onOpenAreaWeapons,
  athleticsBonus,
}: {
  action: CharacterAction;
  runtime: RuntimeState;
  weapons: WeaponStrike[];
  ffUsesLeft: number;
  disabled: boolean;
  save: SaveFn;
  onOpenStrikes: (options: StrikesOpenOptions) => void;
  onOpenAreaWeapons: () => void;
  athleticsBonus: number;
}) {
  if (!action.control) {
    return null;
  }

  const openStrikes = () => {
    if (action.id === "quick-draw") {
      onOpenStrikes({ damageMode: "default", weaponFilter: "all", quickDraw: true });
      return;
    }
    if (
      action.id === "confident-finisher" ||
      action.id === "mobile-finisher" ||
      action.id === "perfect-finisher"
    ) {
      onOpenStrikes({
        damageMode: "finisher",
        weaponFilter: "finisher",
        fortune: action.id === "perfect-finisher",
        failureDamage: action.id === "confident-finisher",
        finisher: { name: action.name },
      });
      return;
    }
    if (action.id === "opportune-riposte") {
      onOpenStrikes({ damageMode: "default", weaponFilter: "melee" });
      return;
    }
    onOpenStrikes({ damageMode: "default", weaponFilter: "all" });
  };

  switch (action.control) {
    case "accelerate":
      return (
        <ActionToggle
          label="Accelerate"
          checked={runtime.accelerate}
          disabled={disabled}
          onChange={(checked) => void save({ accelerate: checked })}
        />
      );
    case "meyel-reroll":
      return (
        <ActionToggle
          label="Meyel's Chosen reroll used"
          checked={runtime.meyelRerollUsed}
          disabled={disabled || runtime.meyelRerollUsed}
          onChange={(checked) => {
            if (checked) void save({ meyelRerollUsed: true });
          }}
        />
      );
    case "haste":
      return (
        <ActionToggle
          label="Haste cast today"
          checked={runtime.hasteUsed}
          disabled={disabled || runtime.hasteUsed}
          onChange={(checked) => {
            if (checked) void save({ hasteUsed: true });
          }}
        />
      );
    case "slow":
      return (
        <ActionToggle
          label="Slow cast today"
          checked={runtime.slowUsed}
          disabled={disabled || runtime.slowUsed}
          onChange={(checked) => {
            if (checked) void save({ slowUsed: true });
          }}
        />
      );
    case "jetpack":
      return (
        <ActionToggle
          label="Jetpack"
          variant="jetpack"
          checked={runtime.jetpack}
          disabled={disabled}
          onChange={(checked) => void save({ jetpack: checked })}
        />
      );
    case "force-field":
      return (
        <ActionToggle
          label="Force Field active"
          variant="force-field"
          checked={runtime.forceFieldActive}
          disabled={disabled || (!runtime.forceFieldActive && ffUsesLeft <= 0)}
          onChange={(checked) => {
            if (checked) {
              void save({ action: "activate-force-field" });
            } else {
              void save({ action: "deactivate-force-field" });
            }
          }}
        />
      );
    case "dueling-parry":
      return (
        <ActionToggle
          label="Dueling Parry"
          checked={runtime.duelingParry}
          disabled={disabled}
          onChange={(checked) => void save({ duelingParry: checked })}
        />
      );
    case "baton-parry":
      return (
        <ActionToggle
          label="Baton Parry"
          checked={runtime.batonParry}
          disabled={disabled}
          onChange={(checked) => void save({ batonParry: checked })}
        />
      );
    case "prepare-to-aid":
      return (
        <ActionToggle
          label="Prepared to Aid"
          checked={runtime.preparedToAid}
          disabled={disabled}
          onChange={(checked) => void save({ preparedToAid: checked })}
        />
      );
    case "aid":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled}
          aria-label="Aid used — no longer prepared"
          onClick={() => void save({ preparedToAid: false })}
        >
          ✓
        </button>
      );
    case "drop-prone":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled || !!getActiveCondition(runtime.conditions, "prone")}
          aria-label="Drop prone"
          onClick={() => {
            if (getActiveCondition(runtime.conditions, "prone")) return;
            void save((runtime) => {
              if (getActiveCondition(runtime.conditions, "prone")) return {};
              return { conditions: [...runtime.conditions, { id: "prone" }] };
            });
          }}
        >
          ↓
        </button>
      );
    case "stand":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled || !getActiveCondition(runtime.conditions, "prone")}
          aria-label="Stand up from prone"
          onClick={() => {
            if (!getActiveCondition(runtime.conditions, "prone")) return;
            void save((runtime) => ({
              conditions: removeCondition(runtime.conditions, "prone"),
            }));
          }}
        >
          ↑
        </button>
      );
    case "delay":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled || runtime.delayed}
          aria-label="Delay your turn"
          onClick={() => void save({ delayed: true })}
        >
          <PauseIcon className="pause-icon" />
        </button>
      );
    case "return-to-initiative":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled || !runtime.delayed}
          aria-label="Return to initiative order"
          onClick={() => void save({ delayed: false })}
        >
          <PlayIcon className="play-icon" />
        </button>
      );
    case "take-cover":
      return (
        <TakeCoverButtons
          cover={runtime.cover}
          disabled={disabled}
          onSelect={(cover) => void save({ cover })}
        />
      );
    case "strikes":
      if (action.id === "targeting-finisher") {
        return (
          <TargetingFinisherControl
            name={action.name}
            disabled={disabled}
            onChoose={(finisher) =>
              onOpenStrikes({ damageMode: "finisher", weaponFilter: "finisher", finisher })
            }
          />
        );
      }
      if (action.id === "opportune-riposte") {
        return (
          <div className="action-riposte-btns">
            <RollBonusButton
              label="Athletics"
              bonus={athleticsBonus}
              disabled={disabled}
              className="btn action-riposte-btn"
            >
              Disarm {formatSignedBonus(athleticsBonus)}
            </RollBonusButton>
            <button
              type="button"
              className="btn btn-icon action-row__icon-btn"
              disabled={disabled}
              onClick={openStrikes}
              aria-label="Open strikes"
            >
              <MaskIcon className="rapier-icon" />
            </button>
          </div>
        );
      }
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled}
          onClick={openStrikes}
          aria-label="Open strikes"
        >
          <MaskIcon className="rapier-icon" />
        </button>
      );
    case "area-weapons":
      return (
        <button
          type="button"
          className="btn btn-icon action-row__icon-btn"
          disabled={disabled}
          onClick={onOpenAreaWeapons}
          aria-label="Open area weapons"
        >
          <MaskIcon className="grenade-icon" />
        </button>
      );
    case "reload":
      return <ReloadActionControl runtime={runtime} disabled={disabled} save={save} />;
    case "weapon-draw":
      return (
        <WeaponCarryActionControl
          mode="draw"
          weapons={weapons}
          runtime={runtime}
          disabled={disabled}
          save={save}
        />
      );
    case "weapon-sheathe":
      return (
        <WeaponCarryActionControl
          mode="sheathe"
          weapons={weapons}
          runtime={runtime}
          disabled={disabled}
          save={save}
        />
      );
    case "weapon-drop":
      return (
        <WeaponCarryActionControl
          mode="drop"
          weapons={weapons}
          runtime={runtime}
          disabled={disabled}
          save={save}
        />
      );
    default: {
      const _exhaustive: never = action.control;
      return _exhaustive;
    }
  }
}
