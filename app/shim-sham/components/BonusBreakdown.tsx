import { formatSigned } from "../ui/format";

/**
 * A check bonus with its separately-tracked parts: base, then status bonus,
 * then combat (Stylish Combatant) circumstance bonus — e.g. "+19 +2 +2".
 * `total` includes `statusBonus` but not `combatBonus`.
 */
export function BonusBreakdown({
  total,
  statusBonus = 0,
  combatBonus = 0,
}: {
  total: number;
  statusBonus?: number;
  combatBonus?: number;
}) {
  return (
    <>
      {formatSigned(total - statusBonus)}
      {statusBonus > 0 ? <span className="bonus-status"> +{statusBonus}</span> : null}
      {combatBonus > 0 ? <span className="action-combat-bonus"> +{combatBonus}</span> : null}
    </>
  );
}
