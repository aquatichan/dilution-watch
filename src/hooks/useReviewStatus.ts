import { useCallback, useEffect, useState } from "react";
import { ILLUSTRATIVE_FLAGS } from "../data/illustrativeFlags";
import {
  sanitizeStatuses,
  toggleStatus,
  type ReviewStatus,
  type StatusMap,
} from "../lib/queue";

export const REVIEW_STORAGE_KEY = "dilution-watch.review-status.v1";

function loadStatuses(): StatusMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeStatuses(JSON.parse(raw), ILLUSTRATIVE_FLAGS);
  } catch {
    // Storage can be blocked or hold corrupt data; start clean rather than crash.
    return {};
  }
}

/**
 * Review marks for the illustrative queue. They persist in sessionStorage for
 * the browser session, so marks survive route changes and reloads in the same
 * tab. They are never sent anywhere.
 */
export function useReviewStatus() {
  const [statuses, setStatuses] = useState<StatusMap>(loadStatuses);

  useEffect(() => {
    try {
      if (Object.keys(statuses).length === 0) {
        window.sessionStorage.removeItem(REVIEW_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(statuses));
      }
    } catch {
      // Ignore storage write failures (private mode, quota); state still works in memory.
    }
  }, [statuses]);

  const toggle = useCallback((id: string, target: "reviewed" | "deprioritized") => {
    setStatuses((current) => toggleStatus(current, id, target));
  }, []);

  const reset = useCallback(() => {
    setStatuses({});
  }, []);

  const statusFor = useCallback(
    (id: string): ReviewStatus => statuses[id] ?? "open",
    [statuses],
  );

  return { statuses, toggle, reset, statusFor };
}
