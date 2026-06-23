import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
export async function summarizeAgentOps(workDir: string) { const traceDir = join(workDir, ".claw", "traces"); const files = await readdir(traceDir).catch(() => []); const traces = []; for (const file of files.filter((f) => f.endsWith(".json"))) traces.push(JSON.parse(await readFile(join(traceDir, file), "utf8"))); return { traceCount: traces.length, totalDurationMs: traces.reduce((n, t) => n + (t.durationMs ?? 0), 0) }; }
