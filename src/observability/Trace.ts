import { AsyncLocalStorage } from "node:async_hooks";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
export class Span { startTime = new Date(); endTime?: Date; durationMs = 0; attributes: Record<string, unknown> = {}; children: Span[] = []; constructor(public name: string, parent?: Span) { parent?.children.push(this); } setAttribute(k: string, v: unknown) { this.attributes[k] = v; } end() { this.endTime = new Date(); this.durationMs = this.endTime.getTime() - this.startTime.getTime(); } }
const store = new AsyncLocalStorage<Span>();
export async function withSpan<T>(name: string, fn: (span: Span) => Promise<T>) { const span = new Span(name, store.getStore()); return store.run(span, async () => { try { return await fn(span); } finally { span.end(); } }); }
export async function exportTrace(root: Span, workDir: string, sessionId: string) { const dir = join(workDir, ".claw", "traces"); await mkdir(dir, { recursive: true }); await writeFile(join(dir, `trace_${sessionId}_${Date.now()}.json`), JSON.stringify(root, null, 2), "utf8"); }
