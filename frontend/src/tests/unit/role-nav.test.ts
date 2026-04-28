import { describe, expect, it } from "vitest";

import { getVisibleRoleNavPaths } from "../utils/role-nav";

describe("getVisibleRoleNavPaths", () => {
  it("returns empty navigation for unknown session", () => {
    expect(getVisibleRoleNavPaths(null)).toEqual([]);
    expect(getVisibleRoleNavPaths(undefined)).toEqual([]);
  });

  it("returns admin navigation", () => {
    expect(getVisibleRoleNavPaths("admin")).toEqual([
      "/dashboard",
      "/employees",
      "/courses",
      "/reports",
      "/profile"
    ]);
  });

  it("returns hr navigation", () => {
    expect(getVisibleRoleNavPaths("hr")).toEqual([
      "/dashboard",
      "/employees",
      "/courses",
      "/reports",
      "/profile"
    ]);
  });

  it("returns employee navigation", () => {
    expect(getVisibleRoleNavPaths("employee")).toEqual([
      "/dashboard",
      "/courses",
      "/test",
      "/profile"
    ]);
  });
});
