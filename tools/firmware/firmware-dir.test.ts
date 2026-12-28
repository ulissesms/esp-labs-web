import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { existingFirmwareDir, viteFirmwareDir } from "./firmware-dir.ts";

describe("firmware checkout location", () => {
  let temp: string | null = null;
  afterEach(() => {
    if (temp) rmSync(temp, { recursive: true, force: true });
    temp = null;
  });

  it("picks the first candidate that has a labs/ folder", () => {
    temp = mkdtempSync(join(tmpdir(), "esp-labs-web-"));
    const root = join(temp, "web");
    const firmware = join(temp, "esp-labs");
    mkdirSync(join(firmware, "labs", "01-hello"), { recursive: true });
    writeFileSync(join(firmware, "labs", "01-hello", "platformio.ini"), "[env:01-hello]\n");
    mkdirSync(root, { recursive: true });

    expect(existingFirmwareDir(root, [undefined, "missing", "../esp-labs"])).toBe(firmware);
    expect(existingFirmwareDir(root, ["missing"])).toBeNull();
  });

  it("gives a Vite-friendly relative path", () => {
    expect(viteFirmwareDir("/project", "/project/.firmware/esp-labs")).toBe(".firmware/esp-labs");
    expect(viteFirmwareDir("/project", "/esp-labs")).toBe("../esp-labs");
  });
});
