import type { BaseTool, ToolContext } from "./ToolRegistry.js";
import { Session } from "../context/Session.js";
import type { AgentEngine } from "../engine/AgentEngine.js";
export class SubagentTool implements BaseTool { name = "spawn_subagent"; description = "Run an isolated child agent."; parameters = { type: "object", properties: { task: { type: "string" } }, required: ["task"] } as const; constructor(private createEngine: () => AgentEngine) {} async execute(args: Record<string, unknown>, ctx: ToolContext) { const session = new Session(`sub_${Date.now()}`, ctx.workDir); session.append({ role: "user", content: String(args.task ?? "") }); await this.createEngine().run(session); return session.getWorkingMemory(6).map((m) => `${m.role}: ${m.content}`).join("\n"); } }
