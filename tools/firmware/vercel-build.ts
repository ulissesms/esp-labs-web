import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { existingFirmwareDir, viteFirmwareDir } from "./firmware-dir.ts";
import { detectLayout } from "./layout.ts";

// The Vercel build command (`bun run build:vercel`). Vercel checks out only esp-labs-web, while
// the code reader reads the committed lab code from the separate esp-labs repository. Locally and
// in GitHub Actions use the sibling checkout when it is already there; on Vercel (or when no
// checkout is found) shallow-clone the firmware repository into .firmware/esp-labs for this build.
const ROOT = join(import.meta.dirname, "..", "..");
const DEFAULT_REPO = "https://github.com/ulissesms/esp-labs.git";
const CLONE_DIR = join(ROOT, ".firmware", "esp-labs");

function cloneFirmware(): string {
  const repo = process.env.FIRMWARE_REPO ?? DEFAULT_REPO;
  console.log(`[firmware] cloning ${repo} into ${viteFirmwareDir(ROOT, CLONE_DIR)}`);
  rmSync(CLONE_DIR, { recursive: true, force: true });
  mkdirSync(dirname(CLONE_DIR), { recursive: true });
  execFileSync("git", ["clone", "--depth", "1", repo, CLONE_DIR], { stdio: "inherit" });
  if (!detectLayout(CLONE_DIR)) throw new Error(`no labs/ folder in ${CLONE_DIR} after cloning ${repo}`);
  return CLONE_DIR;
}

// On Vercel, do not look for a sibling checkout: the deployment only has this repository, so a
// missing explicit FIRMWARE_DIR always clones instead of accidentally depending on the build host.
const localCandidates = process.env.VERCEL ? [] : ["../esp-labs"];
const firmwareDir =
  existingFirmwareDir(ROOT, [process.env.FIRMWARE_DIR, ...localCandidates]) ?? cloneFirmware();
const result = spawnSync("bun", ["run", "build"], {
  cwd: ROOT,
  stdio: "inherit",
  env: { ...process.env, FIRMWARE_DIR: viteFirmwareDir(ROOT, firmwareDir) },
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
