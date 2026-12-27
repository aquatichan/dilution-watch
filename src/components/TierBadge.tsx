import { TIER_LABEL, type Tier } from "../lib/queue";
import { TierMark } from "./Marks";

/**
 * Priority tier badge. Meaning is carried by text and shape as well as color.
 * `compact` shows only the tier word; the full label is used in dense rows.
 */
export function TierBadge({ tier, compact = false }: { tier: Tier; compact?: boolean }) {
  const label = compact ? tier.charAt(0).toUpperCase() + tier.slice(1) : TIER_LABEL[tier];
  return (
    <span className={`tier-badge tier-${tier}`}>
      <TierMark tier={tier} />
      <span>{label}</span>
    </span>
  );
}
