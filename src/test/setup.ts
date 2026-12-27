import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom does not implement scrolling; the app calls it on route changes.
window.scrollTo = vi.fn();

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.restoreAllMocks();
  // Tests may define these to exercise CSV export; remove them so no test leaks state.
  delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
  delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
});
