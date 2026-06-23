import type { Reporter } from "./Reporter.js";
import type { ToolCall, ToolResult } from "../schema/types.js";
export class TerminalReporter implements Reporter { onThinking() { console.log("thinking..."); } onAssistantMessage(content: string) { if (content) console.log(`assistant: ${content}`); } onToolCall(call: ToolCall) { console.log(`tool: ${call.name}`, call.arguments); } onToolResult(result: ToolResult) { console.log(result.ok ? "ok:" : "fail:", result.output); } }
