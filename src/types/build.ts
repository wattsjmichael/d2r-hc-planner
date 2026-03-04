export type Difficulty = "Normal" | "Nightmare" | "Hell"

export type BuildLevel = {
  level: number
  difficulty: Difficulty
  skills: string[] // what to spend skill points on this level
  stats: { str?: number; dex?: number; vit?: number; ene?: number }
  baseTotals: { str: number; dex: number; vit: number; ene: number } // points to spend this level
  gearNow: string[] // what you should be wearing now
  gearNext: string[] // what you're farming for next
  merc: string | null
  farm: string[]
  quests: string[]
runewords: string[]
  notes: string[] // hardcore warnings + reminders
}

export type BuildPlan = {
  id: string
  name: string
  hardcore: true
  levels: BuildLevel[]
}