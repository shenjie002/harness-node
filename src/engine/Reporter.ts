import type { ToolCall, ToolResult } from "../schema/types.js";
export interface Reporter { onThinking?(): void | Promise<void>; onAssistantMessage?(content: string): void | Promise<void>; onToolCall?(call: ToolCall): void | Promise<void>; onToolResult?(result: ToolResult): void | Promise<void>; }
