import { relative, resolve, sep } from "node:path";
import { detectLayout } from "./layout.ts";

/** The first candidate that is a firmware checkout (has labs/), as an absolute path, or null. */
export function existingFirmwareDir(root: string, candidates: readonly (string | undefined)[]): string | null {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const abs = resolve(root, candidate);
    if (detectLayout(abs)) return abs;
  }
  return null;
}

/** A checkout path as FIRMWARE_DIR wants it: relative to the project root, with "/" separators. */
export function viteFirmwareDir(root: string, abs: string): string {
  return relative(root, abs).split(sep).join("/");
}
