import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function cleanupRunArtifacts(runTag: string): Promise<void> {
  const tsxCli = path.resolve(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
  const cleanupScript = path.resolve(process.cwd(), "tests/e2e/helpers/cleanup.ts");

  await execFileAsync(process.execPath, [tsxCli, cleanupScript, runTag], {
    env: process.env,
  });
}
