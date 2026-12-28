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
});

const translatedSections = import.meta.glob<unknown>(
  "../../locales/*/reference-sections/*.json",
  { import: "default", eager: true },
);

describe("translated reference sections", () => {
  const entries = Object.entries(translatedSections);
  it.each(entries)("%s matches TranslatedSectionSchema", (_path, data) => {
    expect(TranslatedSectionSchema.safeParse(data).success).toBe(true);
  });
});
