import type { CharacterSheet } from "@/lib/types";
import type { StrikeDamageMode } from "@/lib/shim-sham/rules/strike-open-options";
import { StrikesSection } from "../sheet/StrikesSection";
import { BottomPanel } from "../BottomPanel";

export function StrikesPanel({
  title = "Strikes",
  weapons,
  finisherDice,
  damageMode,
  fortune,
  failureDamage,
  attackDelta,
  damagePenalized,
  onClose,
}: {
  title?: string;
  weapons: CharacterSheet["static"]["weapons"];
  finisherDice: string;
  damageMode: StrikeDamageMode;
  fortune?: boolean;
  failureDamage?: boolean;
  attackDelta: number;
  damagePenalized: boolean;
  onClose: () => void;
}) {
  return (
    <BottomPanel title={title} onClose={onClose}>
      <StrikesSection
        weapons={weapons}
        finisherDice={finisherDice}
        damageMode={damageMode}
        fortune={fortune}
        failureDamage={failureDamage}
        attackDelta={attackDelta}
        damagePenalized={damagePenalized}
        embedded
      />
    </BottomPanel>
  );
}
