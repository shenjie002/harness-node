import type { Message } from "../schema/types.js";
export class Session { private messages: Message[] = []; constructor(public readonly id: string, public readonly workDir: string) {} append(...messages: Message[]) { this.messages.push(...messages); } getWorkingMemory(limit = 20) { return this.messages.slice(-limit); } }
export class SessionManager { private sessions = new Map<string, Session>(); getOrCreate(id: string, workDir: string) { let s = this.sessions.get(id); if (!s) { s = new Session(id, workDir); this.sessions.set(id, s); } return s; } }
export const globalSessionManager = new SessionManager();
