import type { Provider } from "../provider/Provider.js";
import type { Message } from "../schema/types.js";
import { ToolRegistry } from "../tools/ToolRegistry.js";
import type { Reporter } from "./Reporter.js";
import type { Session } from "../context/Session.js";
import { PromptComposer } from "../context/PromptComposer.js";
import { ContextCompactor } from "../context/ContextCompactor.js";
import { buildRecoveryHint } from "../context/Recovery.js";
import { ReminderDetector } from "./Reminder.js";
import { Span, exportTrace, withSpan } from "../observability/Trace.js";
export interface AgentEngineOptions { provider: Provider; registry: ToolRegistry; workDir: string; maxTurns?: number; enableThinking?: boolean; planMode?: boolean; }
export class AgentEngine {
  constructor(private options: AgentEngineOptions) {}
  async run(session: Session, reporter?: Reporter) {
    const root = new Span("Agent.Run");
    root.setAttribute("workDir", this.options.workDir);
    root.setAttribute("sessionId", session.id);
    await withSpan("Agent.Run", async () => {
      const composer = new PromptComposer(this.options.workDir, this.options.planMode ?? false);
      const compactor = new ContextCompactor();
      const reminder = new ReminderDetector();
      for (let turn = 1; turn <= (this.options.maxTurns ?? 8); turn++) {
        await withSpan(`Turn-${turn}`, async (turnSpan) => {
          const systemMessage = await composer.build();
          const workingMemory = session.getWorkingMemory(20);
          let messages: Message[] = [systemMessage, ...workingMemory];
          messages = compactor.compact(messages);
          turnSpan.setAttribute("context_message_count", messages.length);
          const tools = this.options.registry.getAvailableTools();
          if (this.options.enableThinking) {
            await reporter?.onThinking?.();
            const thinking = await withSpan("LLM.Thinking", () => this.options.provider.generate(messages, []));
            if (thinking.content) messages = [...messages, thinking.message];
          }
          const response = await withSpan("LLM.Action", () => this.options.provider.generate(messages, tools));
          session.append(response.message);
          await reporter?.onAssistantMessage?.(response.content);
          if (!response.toolCalls.length) return;
          for (const call of response.toolCalls) reminder.observe(call);
          const results = await Promise.all(response.toolCalls.map(async (call) => {
            await reporter?.onToolCall?.(call);
            return await withSpan("Tool.Execute", async (span) => {
              span.setAttribute("tool_name", call.name);
              span.setAttribute("arguments", call.arguments);
              return await this.options.registry.execute(call, { workDir: this.options.workDir, reporter });
            });
          }));
          for (const result of results) {
            await reporter?.onToolResult?.(result);
            session.append({ role: "tool", toolCallId: result.toolCallId, content: result.ok ? result.output : result.output + "\n" + buildRecoveryHint(result.output) });
          }
          const reminderText = reminder.buildReminder();
          if (reminderText) session.append({ role: "system", content: reminderText });
        });
      }
    });
    root.end();
    await exportTrace(root, this.options.workDir, session.id);
  }
}
