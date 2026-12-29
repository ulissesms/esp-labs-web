/** Where the guide's author can be found. Labels live in the `common` catalogue (`about.links.<id>`). */
export const AUTHOR_LINKS = [
  { id: "linkedin", href: "https://www.linkedin.com/in/gharsallah/" },
  { id: "github", href: "https://github.com/agharsallah" },
  { id: "x", href: "https://x.com/abderrahmen_g" },
] as const;

/** Where the original project lives on GitHub. */
export const UPSTREAM_REPO_URL = "https://github.com/agharsallah/esp-labs-web";

/** Where the fork maintainer (ulissesms) can be found on GitHub. */
export const FORK_GITHUB_URL = "https://github.com/ulissesms";

/** The one call to action, drawn apart from the plain links. Kept for future use. */
export const COFFEE_URL = "https://buymeacoffee.com/agharsallah";

/** Where readers report a translation issue, fork bug, or propose a lab. */
export const ISSUES_URL = "https://github.com/ulissesms/esp-labs-web/issues/new/choose";

/** A click on a modal dialog's backdrop targets the dialog itself, outside its box. */
export function isOutside(
  box: Pick<DOMRectReadOnly, "left" | "right" | "top" | "bottom">,
   x: number, y: number): boolean {
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
}

/** Everyone who has contributed to this fork and the original guide, on GitHub. */
export const CONTRIBUTORS_URL = "https://github.com/ulissesms/esp-labs-web/graphs/contributors";
