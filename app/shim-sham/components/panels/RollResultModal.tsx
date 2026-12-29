"use client";

import { Fragment, useEffect } from "react";
import type { DamageRollLine, RollResult } from "@/lib/shim-sham/sheet/roll";
import {
  DEGREES_OF_SUCCESS,
  degreeLabel,
  type DegreeOfSuccess,
  type StrikeOutcome,
} from "@/lib/shim-sham/rules/strike-roll";
import { GAINED_PANACHE_EFFECT } from "@/lib/shim-sham/rules/save-roll";
import { finisherLabel, type StrikeFinisher } from "@/lib/shim-sham/rules/targeting-finisher";

import { natClass } from "../../ui/nat-class";
function AttackRollBreakdown({ d20, bonus }: { d20: number; bonus: number }) {
  if (bonus === 0) return null;

  const nat = natClass(d20);
  const operatorText = bonus < 0 ? ` - ${Math.abs(bonus)}` : ` + ${bonus}`;
  return (
    <div className="roll-result__breakdown">
      <span className={`roll-result__die${nat ? ` ${nat}` : ""}`}>{d20}</span>
      <span className="roll-result__operator">{operatorText}</span>
    </div>
  );
}

function CheckRollBody({ result }: { result: Extract<RollResult, { kind: "check" }> }) {
  const nat = natClass(result.d20);
  return (
    <>
      <div className={`roll-result__total${nat ? ` ${nat}` : ""}`}>{result.total}</div>
      <AttackRollBreakdown d20={result.d20} bonus={result.bonus} />
    </>
  );
}

function DegreeButtons({
  options,
  onChoose,
}: {
  options: typeof DEGREES_OF_SUCCESS;
  onChoose: (degree: DegreeOfSuccess) => void;
}) {
  return (
    <div className="roll-result__degrees" role="group" aria-label="Result">
      {options.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={`btn roll-result__degree roll-result__degree--${id}`}
          onClick={() => onChoose(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SaveRollBody({
  result,
  degreeOptions,
  onChooseDegree,
}: {
  result: Extract<RollResult, { kind: "save" }>;
  degreeOptions: typeof DEGREES_OF_SUCCESS;
  onChooseDegree: (degree: DegreeOfSuccess) => void;
}) {
  const nat = natClass(result.d20);
  return (
    <>
      <div className={`roll-result__total${nat ? ` ${nat}` : ""}`}>{result.total}</div>
      <AttackRollBreakdown d20={result.d20} bonus={result.bonus} />
      {result.charmedLife ? (
        <div className="roll-result__fortune">Includes +2 from Charmed Life</div>
      ) : null}
      {result.meyelReroll ? (
        <div className="roll-result__fortune" role="status">
          Critical failure rerolled with Meyel&apos;s Chosen Pahtra
        </div>
      ) : null}
      {result.outcome ? (
        <div role="status">
          <div className={`roll-result__outcome roll-result__degree--${result.outcome.degree}`}>
            {degreeLabel(result.outcome.degree)}
          </div>
          {result.outcome.effects.map((effect) => (
            <div
              key={effect}
              className={effect === GAINED_PANACHE_EFFECT ? "speed-panache" : undefined}
            >
              {effect}
            </div>
          ))}
        </div>
      ) : (
        <DegreeButtons options={degreeOptions} onChoose={onChooseDegree} />
      )}
    </>
  );
}

function DamageRollCell({ line }: { line: DamageRollLine }) {
  const hasRolls = line.rolls.length > 0;
  const hasModifier = line.modifier !== 0;
  if (!hasRolls && !hasModifier) return null;

  const terms = (
    <>
      {line.rolls.map((value, index) => (
        <Fragment key={`d${index}`}>
          {index > 0 ? " + " : null}
          <span className="roll-result__die">{value}</span>
        </Fragment>
      ))}
      {hasModifier ? (
        <>
          {hasRolls ? " + " : null}
          <span>{line.modifier < 0 ? line.modifier : Math.abs(line.modifier)}</span>
        </>
      ) : null}
    </>
  );

  if (line.critMultiplier != null && line.critMultiplier > 1) {
    return (
      <>
        ({terms}) × {line.critMultiplier}
      </>
    );
  }

  if (line.halved) return <>({terms}) ÷ 2</>;

  return terms;
}

/** Index of the d20 kept from a roll-twice (fortune) attack: the higher one. */
function keptFortuneIndex(rolls: [number, number]): number {
  return rolls[0] >= rolls[1] ? 0 : 1;
}

function StrikeDamage({
  outcome,
  finisher,
}: {
  outcome: StrikeOutcome;
  finisher?: StrikeFinisher;
}) {
  return (
    <>
      <div className={`roll-result__outcome roll-result__degree--${outcome.degree}`} role="status">
        {degreeLabel(outcome.degree)}
      </div>
      <div className="roll-result__section-label">Damage</div>
      {outcome.damageLines.length === 0 ? (
        <div className="roll-result__no-damage">No damage</div>
      ) : (
        <table className="roll-damage-table">
          <thead>
            <tr>
              <th scope="col">Type</th>
              <th scope="col">Roll</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {outcome.damageLines.map((line) => (
              <tr key={line.label}>
                <td>{line.label}</td>
                <td className="roll-damage-table__roll-cell">
                  <DamageRollCell line={line} />
                </td>
                <td>{line.subtotal}</td>
              </tr>
            ))}
            <tr className="roll-damage-table__total-row">
              <td colSpan={2}>Total</td>
              <td>{outcome.damageTotal}</td>
            </tr>
          </tbody>
        </table>
      )}
      {outcome.critSpecialization ? (
        <>
          <div className="roll-result__section-label">Critical Specialization</div>
          <div>{outcome.critSpecialization}</div>
        </>
      ) : null}
      {outcome.upgradeCritNotes?.length ? (
        <>
          <div className="roll-result__section-label">Upgrade Critical Effects</div>
          {outcome.upgradeCritNotes.map((note) => (
            <div key={note}>{note}</div>
          ))}
        </>
      ) : null}
      {finisher && outcome.finisherEffect ? (
        <>
          <div className="roll-result__section-label">{finisherLabel(finisher)}</div>
          <div>{outcome.finisherEffect}</div>
        </>
      ) : null}
    </>
  );
}

function StrikeRollBody({
  result,
  onChooseDegree,
}: {
  result: Extract<RollResult, { kind: "strike" }>;
  onChooseDegree: (degree: DegreeOfSuccess) => void;
}) {
  const nat = natClass(result.d20);

  return (
    <>
      <div className="roll-result__section-label">Attack</div>
      <div className={`roll-result__total${nat ? ` ${nat}` : ""}`}>{result.total}</div>
      <AttackRollBreakdown d20={result.d20} bonus={result.bonus} />
      {result.fortuneRolls ? (
        <div className="roll-result__fortune">
          Rolled twice:{" "}
          {result.fortuneRolls.map((roll, index) => (
            <Fragment key={index}>
              {index > 0 ? ", " : null}
              <span
                className={
                  index === keptFortuneIndex(result.fortuneRolls!)
                    ? "roll-result__die"
                    : "roll-result__die--discarded"
                }
              >
                {roll}
              </span>
            </Fragment>
          ))}
        </div>
      ) : null}

      {result.outcome ? (
        <StrikeDamage outcome={result.outcome} finisher={result.finisher} />
      ) : (
        <DegreeButtons options={DEGREES_OF_SUCCESS} onChoose={onChooseDegree} />
      )}
    </>
  );
}

export function RollResultModal({
  result,
  onClose,
  onReroll,
  onChooseDegree,
  degreeOptions = DEGREES_OF_SUCCESS,
}: {
  result: RollResult;
  onClose: () => void;
  onReroll: () => void;
  /** Strikes and saves: pick the result, which rolls the damage or applies the effects. */
  onChooseDegree: (degree: DegreeOfSuccess) => void;
  /** Saves: the results that can be picked. */
  degreeOptions?: typeof DEGREES_OF_SUCCESS;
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
      <div className="panel-sheet roll-result-modal" role="dialog" aria-label={result.label}>
        <div className="panel-header">
          <strong>{result.label}</strong>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="panel-body roll-result-body">
          {result.kind === "strike" ? (
            <StrikeRollBody result={result} onChooseDegree={onChooseDegree} />
          ) : result.kind === "save" ? (
            <SaveRollBody
              result={result}
              degreeOptions={degreeOptions}
              onChooseDegree={onChooseDegree}
            />
          ) : (
            <CheckRollBody result={result} />
          )}
          {result.kind !== "check" && result.outcome ? null : (
            <button type="button" className="btn roll-result__reroll" onClick={onReroll}>
              {result.kind !== "check" ? "Reroll" : "Roll again"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
