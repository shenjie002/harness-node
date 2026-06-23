import type { Message, ProviderResponse, ToolDefinition } from "../schema/types.js";
import type { Provider } from "./Provider.js";
type ClaudeClient = { messages: { create(input: unknown): Promise<any> } };
export class ClaudeProvider implements Provider {
  constructor(private client: ClaudeClient, private model: string) {}
  async generate(messages: Message[], tools: ToolDefinition[] = []): Promise<ProviderResponse> {
    const response = await this.client.messages.create({ model: this.model, max_tokens: 4096, messages: messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })), system: messages.find((m) => m.role === "system")?.content, tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters })) });
    const blocks = response.content ?? [];
    const content = blocks.filter((b: any) => b.type === "text").map((b: any) => b.text).join("\n");
    const toolCalls = blocks.filter((b: any) => b.type === "tool_use").map((b: any) => ({ id: b.id, name: b.name, arguments: b.input ?? {} }));
    const usage = response.usage ? { inputTokens: response.usage.input_tokens ?? 0, outputTokens: response.usage.output_tokens ?? 0, totalTokens: (response.usage.input_tokens ?? 0) + (response.usage.output_tokens ?? 0) } : undefined;
    return { content, toolCalls, usage, message: { role: "assistant", content, toolCalls, usage } };
  }
}
