import type { ToolCall, ToolDefinition, ToolResult } from "../schema/types.js";
export interface ToolContext { workDir: string; signal?: AbortSignal; reporter?: unknown; }
export interface BaseTool { name: string; description: string; parameters: ToolDefinition["parameters"]; execute(args: Record<string, unknown>, ctx: ToolContext): Promise<string>; }
export type ToolMiddleware = (call: ToolCall, ctx: ToolContext, next: () => Promise<ToolResult>) => Promise<ToolResult>;
export class ToolRegistry {
  private tools = new Map<string, BaseTool>();
  private middlewares: ToolMiddleware[] = [];
  register(tool: BaseTool) { this.tools.set(tool.name, tool); console.log(`[Registry] mounted: ${tool.name}`); }
  use(middleware: ToolMiddleware) { this.middlewares.push(middleware); }
  getAvailableTools(): ToolDefinition[] { return [...this.tools.values()].map((tool) => ({ name: tool.name, description: tool.description, parameters: tool.parameters })); }
  async execute(call: ToolCall, ctx: ToolContext): Promise<ToolResult> {
    const tool = this.tools.get(call.name);
    if (!tool) return { toolCallId: call.id, ok: false, output: `unknown tool: ${call.name}`, error: `unknown tool: ${call.name}` };
    const run = async () => { try { return { toolCallId: call.id, ok: true, output: await tool.execute(call.arguments, ctx) }; } catch (error) { const msg = error instanceof Error ? error.message : String(error); return { toolCallId: call.id, ok: false, output: msg, error: msg }; } };
    let next = run;
    for (const middleware of [...this.middlewares].reverse()) {
      const current = next;
      next = () => middleware(call, ctx, current);
    }
    return next();
  }
}
