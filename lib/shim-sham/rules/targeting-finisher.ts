/** @see https://2e.aonprd.com/Feats.aspx?ID=6167 */
export type FinisherTarget = "head" | "arm" | "legs";

export const FINISHER_TARGETS: readonly {
  id: FinisherTarget;
  label: string;
  /** Lasts until the end of your next turn. */
  effect: string;
  /** Also applied on a critical hit; lasts 1 minute. */
  criticalEffect: string;
}[] = [
  { id: "head", label: "Head", effect: "stupefied 2", criticalEffect: "stupefied 1" },
  { id: "arm", label: "Arm", effect: "enfeebled 2", criticalEffect: "enfeebled 1" },
  {
    id: "legs",
    label: "Legs",
    effect: "−10-foot status penalty to Speeds",
    criticalEffect: "−5-foot status penalty to Speeds",
  },
];

/** The finisher a Strike is part of. */
export type StrikeFinisher = {
  name: string;
  /** Body part chosen for Targeting Finisher. */
  target?: FinisherTarget;
};

function finisherTarget(id: FinisherTarget) {
  return FINISHER_TARGETS.find((target) => target.id === id)!;
}

/** e.g. "Confident Finisher" or "Targeting Finisher (Head)". */
export function finisherLabel(finisher: StrikeFinisher): string {
  return finisher.target
    ? `${finisher.name} (${finisherTarget(finisher.target).label})`
    : finisher.name;
}

/** Effect of Targeting Finisher when the Strike hits and deals damage. */
export function targetingFinisherEffect(target: FinisherTarget, critical: boolean): string {
  const { effect, criticalEffect } = finisherTarget(target);
  const base = `${effect} until the end of your next turn`;
  return critical ? `${base}, and ${criticalEffect} for 1 minute` : base;
}
