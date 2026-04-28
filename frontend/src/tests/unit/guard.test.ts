import { describe, expect, it } from "vitest";

import { isNonEmptyString } from "../utils/guard";

describe("isNonEmptyString", () => {
  it("returns true for non-empty strings", () => {
    expect(isNonEmptyString("token")).toBe(true);
  });

  it("returns false for empty or non-string values", () => {
    expect(isNonEmptyString("   ")).toBe(false);
    expect(isNonEmptyString(42)).toBe(false);
    expect(isNonEmptyString(null)).toBe(false);
  });
});
