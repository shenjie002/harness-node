import { createHash } from "node:crypto";
import type { ToolCall } from "../schema/types.js";
export class ReminderDetector { private recent: string[] = []; observe(call: ToolCall) { this.recent.push(createHash("sha1").update(`${call.name}:${JSON.stringify(call.arguments)}`).digest("hex")); this.recent = this.recent.slice(-6); } buildReminder() { return this.recent.length >= 4 && new Set(this.recent).size <= 2 ? "System Reminder: repeated attempts detected; summarize and change strategy." : null; } }
