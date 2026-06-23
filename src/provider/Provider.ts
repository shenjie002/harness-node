import type { Message, ProviderResponse, ToolDefinition } from "../schema/types.js";
export interface Provider { generate(messages: Message[], tools?: ToolDefinition[]): Promise<ProviderResponse>; }
