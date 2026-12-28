import * as z from "zod/mini";
import { type Locale, SOURCE_LOCALE } from "@/i18n/locales";
import { type Block, BlockSchema } from "./schema";

// Optional per-section translations for Espressif's reference:
// src/locales/<locale>/reference-sections/<id>.json -> { title?: string, blocks: Block[] }.
// Loaded lazily on demand; when absent or invalid, the English section is shown unchanged.
const TRANSLATED_SECTIONS = import.meta.glob<unknown>(
  "../../locales/*/reference-sections/*.json",
  { import: "default" },
);

export const TranslatedSectionSchema = z.object({
  title: z.optional(z.string()),
  blocks: z.array(BlockSchema),
});

export interface TranslatedSection {
  readonly title?: string;
  readonly blocks: readonly Block[];
}

/** Loads a language's translated body for one reference section, if present and valid. */
export async function loadTranslatedSection(
  locale: Locale,
  id: string,
): Promise<TranslatedSection | undefined> {
  if (locale === SOURCE_LOCALE) return undefined;
  const load = TRANSLATED_SECTIONS[`../../locales/${locale}/reference-sections/${id}.json`];
  if (!load) return undefined;
  try {
    const parsed = TranslatedSectionSchema.safeParse(await load());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** Applies a translated section body over the English section, keeping the English fallback otherwise. */
export function applyTranslatedSection<T extends { readonly title: string; readonly blocks: readonly Block[] }>(
  section: T,
  translated: TranslatedSection | undefined,
): T & { readonly isTranslated: boolean } {
  if (!translated) return { ...section, isTranslated: false };
  return {
    ...section,
    title: translated.title ?? section.title,
    blocks: translated.blocks,
    isTranslated: true,
  };
}
