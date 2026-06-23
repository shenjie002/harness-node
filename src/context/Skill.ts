import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
export interface Skill { name: string; content: string; }
export async function loadSkills(workDir: string): Promise<Skill[]> { const dir = join(workDir, ".claw", "skills"); const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []); const skills: Skill[] = []; for (const e of entries) { if (!e.isFile() || e.name !== "SKILL.md") continue; const parent = e.parentPath ?? dir; skills.push({ name: parent.split(/[\/]/).pop() ?? "skill", content: await readFile(join(parent, e.name), "utf8") }); } return skills; }
