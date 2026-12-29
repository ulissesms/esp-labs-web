import { describe, expect, it } from "vitest";
import {
  AUTHOR_LINKS,
  CONTRIBUTORS_URL,
  COFFEE_URL,
  FORK_GITHUB_URL,
  ISSUES_URL,
  isOutside,
  UPSTREAM_REPO_URL,
} from "./about-links";

describe("about links", () => {
  it("are all https", () => {
    for (const href of [
      ...AUTHOR_LINKS.map((l) => l.href),
      FORK_GITHUB_URL,
      UPSTREAM_REPO_URL,
      CONTRIBUTORS_URL,
      COFFEE_URL,
      ISSUES_URL,
    ]) {
      expect(new URL(href).protocol).toBe("https:");
    }
  });

  it("point issues and contributors to the fork repository and upstream to the original", () => {
    expect(ISSUES_URL).toContain("ulissesms/esp-labs-web");
    expect(CONTRIBUTORS_URL).toContain("ulissesms/esp-labs-web");
    expect(UPSTREAM_REPO_URL).toContain("agharsallah/esp-labs-web");
  });
});

describe("isOutside", () => {
  const box = { left: 100, right: 300, top: 100, bottom: 200 };
  it("is false inside the box and on its edge", () => {
    expect(isOutside(box, 150, 150)).toBe(false);
    expect(isOutside(box, 100, 200)).toBe(false);
  });
  it("is true beyond any edge", () => {
    expect(isOutside(box, 99, 150)).toBe(true);
    expect(isOutside(box, 301, 150)).toBe(true);
    expect(isOutside(box, 150, 99)).toBe(true);
    expect(isOutside(box, 150, 201)).toBe(true);
  });
});
