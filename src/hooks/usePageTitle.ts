import { useEffect } from "react";

const BASE_TITLE = "Dilution Watch — Which small-caps dilute you next?";

/** Set the document title for the current view. Pass null for the home title. */
export function usePageTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} — Dilution Watch` : BASE_TITLE;
  }, [title]);
}
