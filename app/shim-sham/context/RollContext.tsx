"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import type { StrikeDamageProfile } from "@/lib/types";
import { rollCheck, type RollResult } from "@/lib/shim-sham/sheet/roll";
import type { StrikeDamageMode } from "@/lib/shim-sham/rules/strike-open-options";
import { rollStrikeAttack } from "@/lib/shim-sham/rules/strike-roll";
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
    request.damage,
    request.damageMode,
    { fortune: request.fortune },
  );
}

export function RollProvider({
  children,
  onRollResult,
  charmedLife,
}: {
  children: ReactNode;
  onRollResult?: (result: RollResult) => void;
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
      onRollResult?.(next);
    },
    [onRollResult],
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
    requestRef.current = null;
    setResult(null);
  }, []);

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
