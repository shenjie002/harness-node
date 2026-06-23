import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { BaseTool, ToolContext } from "./ToolRegistry.js";
import { resolveInsideWorkDir } from "./pathSafety.js";
export class WriteFileTool implements BaseTool { name = "write_file"; description = "Write a UTF-8 file inside the workspace."; parameters = { type: "object", properties: { path: { type: "string" }, content: { type: "string" } }, required: ["path", "content"] } as const; async execute(args: Record<string, unknown>, ctx: ToolContext) { const path = String(args.path ?? ""); const full = resolveInsideWorkDir(ctx.workDir, path); await mkdir(dirname(full), { recursive: true }); await writeFile(full, String(args.content ?? ""), "utf8"); return `wrote ${path}`; } }
