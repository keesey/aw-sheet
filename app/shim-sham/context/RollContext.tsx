"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import type { StrikeDamageProfile } from "@/lib/types";
import { rollCheck, type RollResult } from "@/lib/shim-sham/sheet/roll";
import type { StrikeDamageMode } from "@/lib/shim-sham/rules/strike-open-options";
import type { StrikeFinisher } from "@/lib/shim-sham/rules/targeting-finisher";
import {
  rollStrikeAttack,
  rollStrikeOutcome,
  type DegreeOfSuccess,
  type StrikeRollResult,
} from "@/lib/shim-sham/rules/strike-roll";
import { CHARMED_LIFE_BONUS } from "@/lib/shim-sham/rules/charmed-life";
import { RollResultModal } from "../components/panels/RollResultModal";
import { CharmedLifePrompt } from "../components/panels/CharmedLifePrompt";

type StrikeRollRequest = {
  strikeId: string;
  label: string;
  bonus: number;
  mapIndex: number;
  damage: StrikeDamageProfile;
  damageMode: StrikeDamageMode;
  /** Roll the attack twice and use the better result. */
  fortune?: boolean;
  /** Deal half the finisher's precise strike damage on a failure. */
  failureDamage?: boolean;
  /** The finisher the Strike is part of. */
  finisher?: StrikeFinisher;
};

type RollRequest =
  | { type: "check"; label: string; bonus: number; endsCover?: boolean; charmedLife?: boolean }
  | ({ type: "strike" } & StrikeRollRequest);

type RollContextValue = {
  openRoll: (label: string, bonus: number, options?: { endsCover?: boolean }) => void;
  /** Saving throw: offers Charmed Life first when Shim Sham has it. */
  openSave: (label: string, bonus: number) => void;
  openStrikeRoll: (request: StrikeRollRequest) => void;
};

export type CharmedLifeOptions = {
  /** Shim Sham has the Charmed Life feat at the current level. */
  available: boolean;
  /** Panache only matters in an encounter. */
  inEncounter: boolean;
  onGainPanache: () => void;
};

const RollContext = createContext<RollContextValue | null>(null);

function executeRoll(request: RollRequest): RollResult {
  if (request.type === "check") {
    return rollCheck(request.label, request.bonus, {
      endsCover: request.endsCover,
      charmedLife: request.charmedLife,
    });
  }
  return rollStrikeAttack(
    request.strikeId,
    request.label,
    request.bonus,
    request.mapIndex,
    request.damageMode,
    { fortune: request.fortune, finisher: request.finisher },
  );
}

export function RollProvider({
  children,
  onRollResult,
  onStrikeAttack,
  charmedLife,
}: {
  children: ReactNode;
  /** A finished roll. Strikes finish when their result is chosen, or when closed without one. */
  onRollResult?: (result: RollResult) => void;
  /** A Strike's attack was rolled (once per Strike, not on rerolls). */
  onStrikeAttack?: (attack: StrikeRollResult) => void;
  charmedLife?: CharmedLifeOptions;
}) {
  const requestRef = useRef<RollRequest | null>(null);
  const [result, setResult] = useState<RollResult | null>(null);
  const [pendingSave, setPendingSave] = useState<{ label: string; bonus: number } | null>(null);

  const storeRequest = useCallback(
    (request: RollRequest) => {
      requestRef.current = request;
      const next = executeRoll(request);
      setResult(next);
      if (next.kind === "strike") onStrikeAttack?.(next);
      else onRollResult?.(next);
    },
    [onRollResult, onStrikeAttack],
  );

  const openRoll = useCallback(
    (label: string, bonus: number, options?: { endsCover?: boolean }) => {
      storeRequest({ type: "check", label, bonus, endsCover: options?.endsCover });
    },
    [storeRequest],
  );

  const openSave = useCallback(
    (label: string, bonus: number) => {
      if (charmedLife?.available) {
        setPendingSave({ label, bonus });
        return;
      }
      storeRequest({ type: "check", label, bonus });
    },
    [charmedLife?.available, storeRequest],
  );

  const resolvePendingSave = useCallback(
    (useCharmedLife: boolean) => {
      if (!pendingSave) return;
      setPendingSave(null);
      storeRequest({
        type: "check",
        label: pendingSave.label,
        bonus: pendingSave.bonus + (useCharmedLife ? CHARMED_LIFE_BONUS : 0),
        charmedLife: useCharmedLife,
      });
    },
    [pendingSave, storeRequest],
  );

  const openStrikeRoll = useCallback(
    (strikeRequest: StrikeRollRequest) => {
      storeRequest({ type: "strike", ...strikeRequest });
    },
    [storeRequest],
  );

  const closeRoll = useCallback(() => {
    if (result?.kind === "strike" && !result.outcome) onRollResult?.(result);
    requestRef.current = null;
    setResult(null);
  }, [onRollResult, result]);

  const chooseDegree = useCallback(
    (degree: DegreeOfSuccess) => {
      const request = requestRef.current;
      if (request?.type !== "strike" || result?.kind !== "strike" || result.outcome) return;
      const next: StrikeRollResult = {
        ...result,
        outcome: rollStrikeOutcome(degree, request.damage, request.damageMode, {
          failureDamage: request.failureDamage,
          finisher: request.finisher,
        }),
      };
      setResult(next);
      onRollResult?.(next);
    },
    [onRollResult, result],
  );

  const reroll = useCallback(() => {
    if (!requestRef.current) return;
    setResult(executeRoll(requestRef.current));
  }, []);

  return (
    <RollContext.Provider value={{ openRoll, openSave, openStrikeRoll }}>
      {children}
      {pendingSave ? (
        <CharmedLifePrompt
          label={pendingSave.label}
          bonus={pendingSave.bonus}
          onChoose={resolvePendingSave}
          onClose={() => setPendingSave(null)}
        />
      ) : null}
      {result ? (
        <RollResultModal
          result={result}
          onClose={closeRoll}
          onReroll={reroll}
          onChooseDegree={chooseDegree}
          onGainPanache={
            result.kind === "check" && result.charmedLife && charmedLife?.inEncounter
              ? () => {
                  charmedLife.onGainPanache();
                  closeRoll();
                }
              : undefined
          }
        />
      ) : null}
    </RollContext.Provider>
  );
}

export function useRoll(): RollContextValue {
  const context = useContext(RollContext);
  if (!context) {
    throw new Error("useRoll must be used within RollProvider");
  }
  return context;
}
