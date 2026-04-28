import { describe, expect, it } from "vitest";

import { parsePositiveInt } from "../utils/number";

describe("parsePositiveInt", () => {
  it("parses positive integer", () => {
    expect(parsePositiveInt("12")).toBe(12);
  });

  it("returns null for invalid values", () => {
    expect(parsePositiveInt("0")).toBeNull();
    expect(parsePositiveInt("-7")).toBeNull();
    expect(parsePositiveInt("abc")).toBeNull();
  });
});
