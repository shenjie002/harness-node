export type Role = "system" | "user" | "assistant" | "tool";
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export interface ToolCall { id: string; name: string; arguments: Record<string, JsonValue>; }
export interface Usage { inputTokens: number; outputTokens: number; totalTokens: number; }
export interface Message { role: Role; content: string; toolCalls?: ToolCall[]; toolCallId?: string; usage?: Usage; }
export interface ToolDefinition { name: string; description: string; parameters: Record<string, unknown>; }
export interface ProviderResponse { message: Message; content: string; toolCalls: ToolCall[]; usage?: Usage; }
export interface ToolResult { toolCallId: string; ok: boolean; output: string; error?: string; }
