import type { StrikesWeaponFilter } from "@/lib/shim-sham/rules/strikes";
import type { StrikeFinisher } from "@/lib/shim-sham/rules/targeting-finisher";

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
  /** The finisher the Strike is part of. */
  finisher?: StrikeFinisher;
};

export const DEFAULT_STRIKES_OPEN: StrikesOpenOptions = {
  damageMode: "default",
  weaponFilter: "all",
};
