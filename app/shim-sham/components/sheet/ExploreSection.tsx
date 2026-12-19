import type { SkillEntry } from "@/lib/types";
import {
  EXPLORATION_ACTIVITIES,
  explorationActivityBonus,
  explorationActivityBonusSource,
  orderedExplorationActivities,
  type ExplorationActivity,
} from "@/lib/shim-sham/data/exploration-activities";
import { statModClass } from "../../ui/format";
import { RollBonusButton } from "../RollBonusButton";
import { BonusBreakdown } from "../BonusBreakdown";
import { AonLink } from "../AonLink";

function ExploreActivityRow({
  activity,
  level,
  bonus,
  statusBonus,
  bonusDelta,
}: {
  activity: ExplorationActivity;
  level: number;
  bonus?: number;
  statusBonus?: number;
  bonusDelta: number;
}) {
  const className = "action-row action-row--compact action-row--split";

  return (
    <div className={className}>
      <div className="action-row__main">
        <AonLink href={activity.url} className="action-row__link">
          {activity.name}
        </AonLink>
        {activity.note ? (
          <span className="action-row__note">{activity.note(level)}</span>
        ) : null}
      </div>
      {bonus != null ? (
        <div className="action-row__aside">
          <RollBonusButton
            label={activity.name}
            bonus={bonus}
            className={`action-name__bonus ${statModClass(bonusDelta) ?? ""}`.trim()}
          >
            <BonusBreakdown total={bonus} statusBonus={statusBonus} />
          </RollBonusButton>
        </div>
      ) : null}
    </div>
  );
}

export function ExploreSection({
  level,
  skills,
  skillDelta,
  perception,
  perceptionDelta,
}: {
  level: number;
  skills: SkillEntry[];
  skillDelta: Record<string, number>;
  perception: number;
  perceptionDelta: number;
}) {
  const activities = orderedExplorationActivities(EXPLORATION_ACTIVITIES);

  return (
    <div className="stat-card sheet-section actions-main-section">
      <div className="stat-label" style={{ marginBottom: "0.5rem" }}>
        Activities
      </div>
      {activities.map((activity) => {
        const source = explorationActivityBonusSource(activity, level);
        const bonus = explorationActivityBonus(activity, level, skills, perception);
        const statusBonus = skills.find((entry) => entry.name === source)?.statusBonus;
        const bonusDelta =
          source === "Perception" ? perceptionDelta : source ? skillDelta[source] ?? 0 : 0;

        return (
          <ExploreActivityRow
            key={activity.id}
            activity={activity}
            level={level}
            bonus={bonus}
            statusBonus={statusBonus}
            bonusDelta={bonusDelta}
          />
        );
      })}
    </div>
  );
}
