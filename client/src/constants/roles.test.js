import { describe, it, expect } from "vitest";
import { ROLES, roleSatisfies, canEdit, isAdmin } from "./roles";

describe("roleSatisfies", () => {
  it("ranks admin above editor above viewer", () => {
    expect(roleSatisfies(ROLES.ADMIN, ROLES.VIEWER)).toBe(true);
    expect(roleSatisfies(ROLES.ADMIN, ROLES.EDITOR)).toBe(true);
    expect(roleSatisfies(ROLES.EDITOR, ROLES.VIEWER)).toBe(true);
    expect(roleSatisfies(ROLES.VIEWER, ROLES.EDITOR)).toBe(false);
    expect(roleSatisfies(ROLES.EDITOR, ROLES.ADMIN)).toBe(false);
  });

  it("treats an exact role match as satisfying the requirement", () => {
    expect(roleSatisfies(ROLES.EDITOR, ROLES.EDITOR)).toBe(true);
  });

  it("returns false when there's no role at all (no workspace access)", () => {
    expect(roleSatisfies(null, ROLES.VIEWER)).toBe(false);
    expect(roleSatisfies(undefined, ROLES.VIEWER)).toBe(false);
  });
});

describe("canEdit", () => {
  it("is true for editor and admin, false for viewer and no role", () => {
    expect(canEdit(ROLES.EDITOR)).toBe(true);
    expect(canEdit(ROLES.ADMIN)).toBe(true);
    expect(canEdit(ROLES.VIEWER)).toBe(false);
    expect(canEdit(null)).toBe(false);
  });
});

describe("isAdmin", () => {
  it("is only true for the admin role", () => {
    expect(isAdmin(ROLES.ADMIN)).toBe(true);
    expect(isAdmin(ROLES.EDITOR)).toBe(false);
    expect(isAdmin(ROLES.VIEWER)).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});
