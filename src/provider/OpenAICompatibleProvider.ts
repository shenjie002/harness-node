import type { Message, ProviderResponse, ToolDefinition } from "../schema/types.js";
import type { Provider } from "./Provider.js";
type OpenAIClient = { chat: { completions: { create(input: unknown): Promise<any> } } };
export class OpenAICompatibleProvider implements Provider {
  constructor(private client: OpenAIClient, private model: string) {}
  async generate(messages: Message[], tools: ToolDefinition[] = []): Promise<ProviderResponse> {
    const response = await this.client.chat.completions.create({ model: this.model, messages: messages.map((m) => ({ role: m.role, content: m.content, tool_call_id: m.toolCallId })), tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } })) });
    const msg = response.choices?.[0]?.message ?? {};
    const toolCalls = (msg.tool_calls ?? []).map((c: any) => ({ id: c.id, name: c.function?.name, arguments: JSON.parse(c.function?.arguments || "{}") }));
    const usage = response.usage ? { inputTokens: response.usage.prompt_tokens ?? 0, outputTokens: response.usage.completion_tokens ?? 0, totalTokens: response.usage.total_tokens ?? 0 } : undefined;
    return { content: msg.content ?? "", toolCalls, usage, message: { role: "assistant", content: msg.content ?? "", toolCalls, usage } };
  }
}
