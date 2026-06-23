import type { AgentEngine } from "../engine/AgentEngine.js";
import { globalSessionManager } from "../context/Session.js";
export function createFeishuWebhookHandler(engine: AgentEngine, workDir: string) { return async function handleFeishuEvent(body: any) { const text = body?.event?.message?.content ?? body?.text ?? ""; const chatId = body?.event?.message?.chat_id ?? "default"; if (!text) return { ok: true, ignored: true }; const session = globalSessionManager.getOrCreate(chatId, workDir); session.append({ role: "user", content: text }); await engine.run(session); return { ok: true }; }; }
