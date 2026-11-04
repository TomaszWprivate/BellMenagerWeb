import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const specPath = join(root, "openapi", "openapi.json");
const orvalCli = join(root, "node_modules", "orval", "dist", "bin", "orval.mjs");

if (!existsSync(specPath)) {
  console.warn("Skipping API client generation: openapi/openapi.json is missing.");
  process.exit(0);
}

if (!existsSync(orvalCli)) {
  console.error("Cannot generate API client: orval is not installed. Run npm install.");
  process.exit(1);
}

const result = spawnSync(process.execPath, [orvalCli], {
  cwd: root,
  stdio: "inherit",
});

process.exit(result.status === null ? 1 : result.status);
