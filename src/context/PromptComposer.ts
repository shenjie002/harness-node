import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Message } from "../schema/types.js";
import { loadSkills } from "./Skill.js";
export class PromptComposer { constructor(private workDir: string, private planMode = false) {} async build(): Promise<Message> { const agents = await readFile(join(this.workDir, "AGENTS.md"), "utf8").catch(() => ""); const skills = await loadSkills(this.workDir); const parts = ["You are tiny-openclaw-ts.", agents && `# AGENTS.md
${agents}`, skills.length && `# Skills
${skills.map((s) => s.content).join("\n\n")}`, this.planMode && "# Plan Mode\nMaintain PLAN.md and TODO.md for long tasks."]; return { role: "system", content: parts.filter(Boolean).join("\n\n") }; } }
