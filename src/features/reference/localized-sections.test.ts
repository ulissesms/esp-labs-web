import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { applyTranslatedSection, TranslatedSectionSchema } from "./localized-sections";
import type { Block } from "./schema";

describe("applyTranslatedSection", () => {
  const enBlocks: readonly Block[] = [
    { t: "p", s: [{ n: 1, c: [{ t: "text", v: "Hello world." }] }] },
  ];
  const ptBlocks: readonly Block[] = [
    { t: "p", s: [{ n: 1, c: [{ t: "text", v: "Olá mundo." }] }] },
  ];
  const section = { id: "A1", doc: "A" as const, title: "Getting Started", words: 2, blocks: enBlocks };

  it("keeps the English section and marks isTranslated=false when there is no translation", () => {
    expect(applyTranslatedSection(section, undefined)).toEqual({
      ...section,
      isTranslated: false,
    });
  });

  it("replaces blocks and optional title and marks isTranslated=true when translated", () => {
    expect(applyTranslatedSection(section, { title: "Começando", blocks: ptBlocks })).toEqual({
      ...section,
      title: "Começando",
      blocks: ptBlocks,
      isTranslated: true,
    });
  });

  it("preserves the section title when the translation omits title", () => {
    expect(applyTranslatedSection(section, { blocks: ptBlocks })).toEqual({
      ...section,
      blocks: ptBlocks,
      isTranslated: true,
    });
  });

  it("marks isTranslated=false when the translation is flagged partial", () => {
    expect(applyTranslatedSection(section, { title: "Começando", partial: true, blocks: ptBlocks })).toEqual({
      ...section,
      title: "Começando",
      blocks: ptBlocks,
      isTranslated: false,
    });
  });
});

describe("static translated reference sections", () => {
  const indexPath = resolve(process.cwd(), "public/reference/localized-index.json");

  it("localized-index.json lists valid existing section files", () => {
    expect(existsSync(indexPath)).toBe(true);
    const index = JSON.parse(readFileSync(indexPath, "utf8")) as Record<string, string[]>;
    const locales = Object.keys(index);
    expect(locales.length).toBeGreaterThan(0);

    for (const [locale, ids] of Object.entries(index)) {
      for (const id of ids) {
        const filePath = resolve(process.cwd(), "public/reference", locale, "sections", `${id}.json`);
        expect(existsSync(filePath), `missing ${filePath}`).toBe(true);
      }
      // Spot-check the first section against TranslatedSectionSchema.
      const firstId = ids[0];
      if (firstId) {
        const sample = JSON.parse(
          readFileSync(resolve(process.cwd(), "public/reference", locale, "sections", `${firstId}.json`), "utf8"),
        );
        expect(TranslatedSectionSchema.safeParse(sample).success).toBe(true);
      }
    }
  });
});
