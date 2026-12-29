import type { StrikesWeaponFilter } from "@/lib/shim-sham/rules/strikes";

export type StrikeDamageMode = "default" | "finisher";

export type StrikesOpenOptions = {
  damageMode: StrikeDamageMode;
  weaponFilter: StrikesWeaponFilter;
  /** Draw and Strike in one action — lists stowed weapons only. */
  quickDraw?: boolean;
  /** Roll the attack twice and use the better result (Perfect Finisher). */
  fortune?: boolean;
  /** Deal half the finisher's precise strike damage on a failure (Confident Finisher). */
  failureDamage?: boolean;
  /** Name of the finisher the Strike is part of, for the session log. */
  finisher?: string;
};

export const DEFAULT_STRIKES_OPEN: StrikesOpenOptions = {
  damageMode: "default",
  weaponFilter: "all",
};
