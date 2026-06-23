import { readFile } from "node:fs/promises";
import type { BaseTool, ToolContext } from "./ToolRegistry.js";
import { resolveInsideWorkDir } from "./pathSafety.js";
export class ReadFileTool implements BaseTool { name = "read_file"; description = "Read a UTF-8 file inside the workspace."; parameters = { type: "object", properties: { path: { type: "string" } }, required: ["path"] } as const; async execute(args: Record<string, unknown>, ctx: ToolContext) { return await readFile(resolveInsideWorkDir(ctx.workDir, String(args.path ?? "")), "utf8"); } }
