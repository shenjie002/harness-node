import type { AgentEngine } from "../engine/AgentEngine.js";
import { Session } from "../context/Session.js";
export interface BenchmarkCase { id: string; prompt: string; expect: string; }
export class BenchmarkRunner { constructor(private engine: AgentEngine, private workDir: string) {} async run(cases: BenchmarkCase[]) { const results = []; for (const c of cases) { const session = new Session(c.id, this.workDir); session.append({ role: "user", content: c.prompt }); const started = Date.now(); await this.engine.run(session); const transcript = session.getWorkingMemory(50).map((m) => m.content).join("\n"); results.push({ id: c.id, passed: transcript.includes(c.expect), durationMs: Date.now() - started }); } return results; } }
