import { resolve, relative } from "node:path";
export function resolveInsideWorkDir(workDir: string, requestedPath: string) { const full = resolve(workDir, requestedPath); const rel = relative(resolve(workDir), full); if (rel.startsWith("..") || rel === "..") throw new Error(`path escapes workDir: ${requestedPath}`); return full; }
