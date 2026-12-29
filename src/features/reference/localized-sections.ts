import * as z from "zod/mini";
import { type Locale, SOURCE_LOCALE } from "@/i18n/locales";
import { type Block, BlockSchema } from "./schema";

// Optional per-section translations for Espressif's reference, served as static JSON files:
//   <referenceUrl><locale>/sections/<id>.json -> { title?: string, blocks: Block[] }
// A tiny manifest (<referenceUrl>localized-index.json) lists which section ids exist per locale
// so untranslated sections never trigger a 404 request and Vite never bundles thousands of chunks.

export const TranslatedSectionSchema = z.object({
  title: z.optional(z.string()),
  partial: z.optional(z.boolean()),
  blocks: z.array(BlockSchema),
});

export interface TranslatedSection {
  readonly title?: string;
  readonly partial?: boolean;
  readonly blocks: readonly Block[];
}

const LocalizedIndexSchema = z.record(z.string(), z.array(z.string()));
const indexCache = new Map<string, Promise<ReadonlyMap<string, ReadonlySet<string>>>>();

function loadLocalizedIndex(base: string): Promise<ReadonlyMap<string, ReadonlySet<string>>> {
  let cached = indexCache.get(base);
  if (!cached) {
    const href = new URL(`${base}localized-index.json`, document.baseURI).href;
    cached = fetch(href)
      .then((res) => (res.ok ? res.json() : {}))
      .then((raw: unknown) => {
        const parsed = LocalizedIndexSchema.safeParse(raw);
        const map = new Map<string, ReadonlySet<string>>();
        if (parsed.success) {
          for (const [locale, ids] of Object.entries(parsed.data)) {
            map.set(locale, new Set(ids));
          }
        }
        return map;
      })
      .catch(() => new Map<string, ReadonlySet<string>>());
    indexCache.set(base, cached);
  }
  return cached;
}

/** Loads a language's translated body for one reference section, if present and valid. */
export async function loadTranslatedSection(
  locale: Locale,
  id: string,
  base = "./reference/",
  signal?: AbortSignal,
): Promise<TranslatedSection | undefined> {
  if (locale === SOURCE_LOCALE) return undefined;
  try {
    const index = await loadLocalizedIndex(base);
    if (!index.get(locale)?.has(id)) return undefined;
    const href = new URL(`${base}${encodeURIComponent(locale)}/sections/${encodeURIComponent(id)}.json`, document.baseURI).href;
    const res = await fetch(href, { signal });
    if (!res.ok) return undefined;
    const parsed = TranslatedSectionSchema.safeParse(await res.json());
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
    isTranslated: !translated.partial,
  };
}
