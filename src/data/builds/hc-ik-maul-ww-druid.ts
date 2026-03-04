import type { BuildPlan, BuildLevel, Difficulty } from "@/types/build"

// Druid base stats (no items)
const BASE = { str: 15, dex: 20, vit: 25, ene: 20 }
const IK_ARMOR_REQ_STR = 232
const IK_ONLINE_LEVEL = 76

function difficultyForLevel(level: number): Difficulty {
  if (level <= 40) return "Normal"
  if (level <= 75) return "Nightmare"
  return "Hell"
}

type StatSpend = BuildLevel["stats"]

function addStats(totals: typeof BASE, spend: StatSpend) {
  totals.str += spend.str ?? 0
  totals.dex += spend.dex ?? 0
  totals.vit += spend.vit ?? 0
  totals.ene += spend.ene ?? 0
}

function cloneTotals(t: typeof BASE) {
  return { str: t.str, dex: t.dex, vit: t.vit, ene: t.ene }
}

/**
 * Default per-level stat spend rules (Hardcore-safe):
 * - Levels 1–15: all vit
 * - Levels 16–20: +2 str, +3 vit
 * - Levels 21–30: +3 str, +2 vit
 * - Levels 31–60: +2 str every 3 levels, rest vit
 * - Levels 61–99: all vit (unless you later override for IK requirements)
 */
function makeStatPlanner() {
  const IK_RAMP_START = 31

  // These get set once, right when we enter the ramp.
  let rampStartStr: number | null = null
  let rampLevels = 0
  let rampNeed = 0
  let basePerLevel = 0
  let remainder = 0

  return function statSpendForLevel(level: number, currentTotals: typeof BASE): StatSpend {
    // 1–15: all vit
    if (level <= 15) return { vit: 5 }

    // 16–20: +2 str, +3 vit
    if (level <= 20) return { str: 2, vit: 3 }

    // 21–30: +3 str, +2 vit
    if (level <= 30) return { str: 3, vit: 2 }

    // Initialize ramp values the moment we hit level 31 (after level 30 spend has been applied)
    if (level === IK_RAMP_START && rampStartStr === null) {
      rampStartStr = currentTotals.str
      rampLevels = IK_ONLINE_LEVEL - IK_RAMP_START + 1 // 31..76 inclusive
      rampNeed = Math.max(0, IK_ARMOR_REQ_STR - rampStartStr)

      basePerLevel = Math.floor(rampNeed / rampLevels)
      remainder = rampNeed % rampLevels
    }

    // 31–76: deterministic ramp to exactly 232 STR at 76, no early overshoot
    if (level >= IK_RAMP_START && level <= IK_ONLINE_LEVEL && rampStartStr !== null) {
      const progress = level - IK_RAMP_START + 1 // 1..rampLevels

      // Desired STR at this level = start + base*progress + (extra +1 for first 'remainder' levels)
      const desiredStr =
        rampStartStr + basePerLevel * progress + Math.min(remainder, progress)

      const needThisLevel = Math.max(0, desiredStr - currentTotals.str)
      const strSpend = Math.min(5, needThisLevel)
      return { str: strSpend, vit: 5 - strSpend }
    }

    // 77+: all vit
    return { vit: 5 }
  }
}

/**
 * Default skill text per level (simple + consistent).
 * We'll keep it as "what to spend this level" (not totals).
 * You can later replace strings for perfect point-by-point accuracy if you want.
 */
function skillSpendForLevel(level: number): string[] {
  // Early: Werewolf + Lycanthropy
  if (level === 1) return ["+1 Werewolf"]
  if (level === 3) return ["+1 Lycanthropy"]
  if (level >= 4 && level <= 17) return ["+1 Lycanthropy"]

  // Safety + prereqs
  if (level === 18) return ["+1 Oak Sage (Hardcore safety)"]
  if (level === 24) return ["+1 Summon Dire Wolf (prereq utility path)"]

  // Fury spike
  if (level === 30) return ["+1 Fury (power spike)"]

  // Post-30: pump Fury hard, keep form/life scaling, sprinkle safety
  if (level >= 31 && level <= 40) return ["+1 Fury"]
  if (level >= 41 && level <= 55) return ["+1 Fury or +1 Lycanthropy (alternate if Fury is capped)"]
  if (level >= 56 && level <= 75) return ["+1 Heart of Wolverine (damage) or +1 Oak Sage (HC)"]
  return ["+1 Oak Sage (HC) or +1 Heart of Wolverine (pick based on comfort)"]
}
function questsForLevel(level: number): string[] {
  // “What should I be doing / have done around now”
  if (level <= 5) return ["Den of Evil (+1 skill)", "Countess access (start rune farming)"]
  if (level <= 10) return ["Andariel prep (antidotes + fire res)", "Unlock Act 2"]
  if (level <= 15) return ["Radament soon (+1 skill)", "Get Horadric Cube"]
  if (level <= 22) return ["Radament (+1 skill)", "Cube + Staff + Amulet", "Duriel prep (thawing potions)"]
  if (level <= 27) return ["Lam Esen’s Tome (+5 stats)", "Mephisto (progress)"]
  if (level <= 30) return ["Izual (+2 skill points)", "Normal Hellforge (rune)", "Diablo (progress)"]
  if (level <= 40) return ["Anya (resist scroll)", "Baal runs (overlevel before Nightmare)"]
  if (level <= 60) return ["Nightmare Hellforge (rune)", "Nightmare Anya (resist scroll)", "Baal runs / gear farming"]
  if (level <= 75) return ["Prep for Hell: resists + merc stability", "Finish NM Baal if not done"]
  return ["Hell Anya (resist scroll)", "Hell Hellforge (rune)", "Farm route: Pit → Trav (if safe) → Chaos → Baal"]
}

function runewordsForLevel(level: number): string[] {
  // Targets, not requirements. Keep it simple + HC-relevant.
  if (level <= 12) return ["Stealth (Tal + Eth) — early speed/FHR"]
  if (level <= 24) return ["Stealth (Tal + Eth)", "Optional: Malice (Ith + El + Eth) in a 3os weapon (cheap early dmg)"]
  if (level <= 40) return ["Smoke (Nef + Lum) — big resist spike (HC)", "Optional: Strength (Amn + Tir) for leech (if needed)"]
  if (level <= 60) return ["Smoke (Nef + Lum)", "Treachery (Shael + Thul + Lem) — great on merc later"]
  if (level <= 75) return ["Treachery (Shael + Thul + Lem) on merc", "Optional: Duress (Shael + Um + Thul) if you go that route"]
  return ["Treachery on merc", "Socketing plan for IK pieces (as they drop)"]
}

function gearNowForLevel(level: number): string[] {
  if (level <= 5) return ["Best damage melee weapon", "Any armor with life/resists", "Belt with more pot slots ASAP"]
  if (level <= 12) return ["Shop/find a 2–3 socket Maul", "Stealth (Tal+Eth) if you have it", "Life/resist rings"]
  if (level <= 20) return ["Stealth if available", "Best 2H upgrade you can find", "Stack life charms"]
  if (level <= 29) return ["Best 2H you can find", "Life/resists > damage", "Full belt + lots of pots"]
  if (level <= 40) return ["Fury online: best 2H available", "Resists for Diablo/Baal", "Any FHR you can get"]
  if (level <= 60) return ["Bonesnap / Steeldriver if found", "Smoke (Nef+Lum) if possible", "Resists for Nightmare"]
  if (level <= 75) return ["Ribcracker (core weapon) if found", "Duriel's Shell / Smoke", "String of Ears if found"]
  return ["Transition toward IK pieces", "Max resists mindset", "Life leech + DR where possible"]
}

function gearNextForLevel(level: number): string[] {
  if (level <= 10) return ["Stealth base (2os armor)", "Boots with FRW", "Life/resist charms"]
  if (level <= 20) return ["Weapon upgrade (shop/gamble)", "Better belt + gloves", "Prep antidotes/thawing"]
  if (level <= 30) return ["Bonesnap / Steeldriver (target)", "Nightmare resist gear plan", "Fury-ready weapon"]
  if (level <= 45) return ["Start hunting Ribcracker", "Smoke (Nef+Lum)", "Cannot Be Frozen source (future)"]
  if (level <= 60) return ["Ribcracker (Shael later)", "String of Ears", "Goblin Toe / Gore Rider (later)"]
  if (level <= 75) return ["Highlord's Wrath (later)", "IK pieces as they drop", "Merc upgrades (life leech, IAS)"]
  return ["Full IK set targets", "Endgame charms/resists", "Merc: Reaper's Toll + Treachery + Andy's (ideal)"]
}

function mercForLevel(level: number): string | null {
  if (level < 6) return null
  if (level <= 15) return "Act 1 Rogue (Cold) for safety"
  if (level <= 40) return "Act 2 Prayer merc (Normal) for sustain"
  if (level <= 75) return "Act 2 Might merc (Nightmare) for damage scaling"
  return "Act 2 Might merc (Hell). Gear him like a king (life leech + IAS + resists)."
}

function farmForLevel(level: number): string[] {
  if (level <= 5) return ["Cold Plains / Stony Field", "Tristram (if safe)", "Countess (careful)"]
  if (level <= 15) return ["Countess (Tal+Eth)", "Tristram", "Act 2 outdoor zones (safe XP)"]
  if (level <= 24) return ["Tal Rasha Tombs (XP)", "Canyon of the Magi", "Farm until Duriel feels safe"]
  if (level <= 30) return ["Mephisto area (if safe)", "Chaos approach (careful)", "Act 5 Eldritch/Shenk"]
  if (level <= 40) return ["Normal Baal runs (overlevel)", "Act 5 Eldritch/Shenk", "Pindle (careful)"]
  if (level <= 60) return ["Nightmare Mephisto", "Nightmare Chaos Sanctuary (if safe)", "Nightmare Baal"]
  if (level <= 75) return ["Nightmare Baal (if not Hell-ready)", "NM Chaos", "NM Meph (gear targets)"]
  return ["Hell The Pit", "Hell Travincal", "Hell Chaos Sanctuary", "Hell Baal (only when safe)"]
}

function notesForLevel(level: number): string[] {
  const diff = difficultyForLevel(level)
  const notes: string[] = []

  notes.push("Hardcore rule: If resists are trash, you farm. You do not push.")
  notes.push("Always keep a TP ready. If the screen looks wrong, leave.")

  if (level <= 10) notes.push("Early HC: pull small packs, avoid archer clumps, use doorways.")
  if (level === 10) notes.push("Andariel: antidotes + fire resist. Don’t stand still.")
  if (level >= 18 && level <= 22) notes.push("Duriel is a character-killer. Overlevel, stack thawing, TP discipline.")
  if (level >= 20) notes.push("Act 3: be paranoid about getting surrounded. Back up constantly.")
  if (level >= 24) notes.push("Act 4/Diablo: lightning hose can kill you. Keep moving.")
  if (level >= 28 && level <= 40) notes.push("Before Nightmare: overlevel in Baal runs. HC hates underleveled transitions.")
  if (diff === "Nightmare") notes.push("Nightmare: fix resists first. Don’t rush the difficulty jump.")
  if (diff === "Hell") notes.push("Hell: do NOT enter if resists are low. Farm NM until you’re stacked.")
  if (diff === "Hell") notes.push("Hell: avoid scary mods (Extra Fast + Fanaticism + Cursed). Reset packs.")

  // Key safety gates you’ll care about
  if (level === 41) notes.push("NM start: if you feel squishy, go back to Normal Baal and overlevel.")
  if (level === 61) notes.push("Approaching Hell: aim for solid resists and a stable merc before the jump.")
  if (level === 76) notes.push("Hell start: play like a coward. Pit/Trav can erase HC chars.")

  return notes
}

/**
 * Overrides: Use this to make specific levels hand-authored.
 * We keep your existing Level 1–15 exact entries intact.
 */
const OVERRIDES: Record<number, Partial<BuildLevel>> = {
  // 1–15: keep the content you already validated (we’ll rely on your existing text)
  1: {
    skills: ["+1 Werewolf"],
    gearNow: ["Any melee weapon with good damage", "Any armor with life/resists"],
    gearNext: ["Shop a 2–3 socket Maul (Charsi)"],
    merc: null,
    farm: ["Blood Moor / Cold Plains (safe XP)"],
    notes: ["HC rule: play slow, overlevel early, keep a TP scroll ready."],
  },
  2: {
    skills: ["Save point (or +1 Lycanthropy at 3)"],
    gearNow: ["Maul or best damage weapon you found"],
    gearNext: ["Any 2–3 socket armor for early runeword later"],
    merc: null,
    farm: ["Cold Plains"],
    notes: ["Prioritize life and resists over damage this early."],
  },
  3: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Best damage weapon"],
    gearNext: ["Socketed Maul (2–3os)", "Any belt with slots"],
    merc: null,
    farm: ["Stony Field (safe packs)"],
    notes: ["Don’t fight big archer packs head-on. Pull small groups."],
  },
  4: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Keep upgrading weapon damage"],
    gearNext: ["Boots with Faster Run/Walk if possible"],
    merc: null,
    farm: ["Tristram (if safe)"],
    notes: ["If Tristram feels spicy, leave. HC is patience."],
  },
  5: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Any gloves with IAS are a bonus"],
    gearNext: ["Life/resist rings", "Life/resist amulet"],
    merc: null,
    farm: ["Tristram / Countess Tower (careful)"],
    notes: ["Tower archers can delete you. Walk, pull, use doorways."],
  },
  6: {
    skills: ["+1 Werewolf (or +1 Lycanthropy if you prefer)"],
    gearNow: ["2–3 socket Maul (fill with damage jewels if found)"],
    gearNext: ["Stealth (Tal + Eth) armor base (save runes)"],
    merc: "Act 1 Rogue (Cold) if you want extra safety",
    farm: ["Countess (runes)"],
    notes: ["Countess is worth farming early for Tal/Eth."],
  },
  7: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Stealth if you got Tal+Eth + 2os armor"],
    gearNext: ["Better weapon: any big 2H mace/maul upgrade"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Countess / Black Marsh"],
    notes: ["If resists are bad, farm more. Don’t rush Act bosses."],
  },
  8: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Stealth (optional but great)"],
    gearNext: ["Any helm with life or resists"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Black Marsh / Tamoe Highlands edge"],
    notes: ["Avoid getting surrounded. Back up constantly."],
  },
  9: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Prioritize life > everything"],
    gearNext: ["Better belt (more pot slots)"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Tristram (safe clear)"],
    notes: ["Keep antidote potions for Andariel later."],
  },
  10: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Any charm with life/resists"],
    gearNext: ["Prepare for Andariel: antidotes, fire res"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Jail / Catacombs 1–2 (careful)"],
    notes: ["Don’t face-tank Andariel without antidotes + decent life."],
  },
  11: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Stealth + life charms"],
    gearNext: ["Upgrade weapon damage (shop/gamble if needed)"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Catacombs (slow)"],
    notes: ["If you get cursed + swarmed, bail out. TP is your best skill."],
  },
  12: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Any IAS gloves help"],
    gearNext: ["Resist rings/amulet"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Act 2 Sewers entry (safe portions)"],
    notes: ["Act 2 beetles later are dangerous if lightning res is low."],
  },
  13: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Keep weapon upgraded"],
    gearNext: ["Shop a good 2H mace/maul if your damage feels low"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Rocky Waste / Dry Hills"],
    notes: ["Don’t get pinned by charging enemies."],
  },
  14: {
    skills: ["+1 Lycanthropy"],
    gearNow: ["Life, resists, pot slots"],
    gearNext: ["Prepare for Tombs leveling (next)"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Far Oasis (safer XP)"],
    notes: ["If you feel underpowered, do more outdoor farming."],
  },
  15: {
    skills: ["+1 Lycanthropy (final push before Fury at 30)"],
    gearNow: ["Stealth + best 2H you can find"],
    gearNext: ["Bonesnap / Steeldriver (future weapon targets)"],
    merc: "Act 1 Rogue (Cold)",
    farm: ["Tal Rasha Tombs (once you reach them)"],
    notes: ["Tombs are great XP. Pull slowly. Watch for extra-fast packs."],
  },
  76: {
  gearNow: [
    "Immortal King's Soul Cage (Sacred Armor)",
    "Immortal King's Stone Crusher (Ogre Maul)",
    "Immortal King's Detail (War Belt)",
    "Immortal King's Forge (War Gauntlets)",
    "Immortal King's Pillar (War Boots)",
    "Immortal King's Will (Helm)"
  ],
  gearNext: [
    "Socket IK Maul (Shael / IAS jewel depending on feel)",
    "Resist/life charms to cap resists in Hell"
  ],
  notes: [
    "IK ONLINE. You should be able to equip IK Soul Cage at 232 base STR at level 76.",
    "Hell rule: farm Pit first. Avoid scary mods until you’re comfortable."
  ],
  farm: ["Hell The Pit", "Hell Travincal (only if safe)", "Hell Chaos (only if stable)"]
},

  // A few milestone “make it explicit” overrides
  30: { skills: ["+1 Fury (power spike)"], farm: ["Normal Baal (overlevel for Nightmare)"] },
  41: { notes: ["Nightmare start: fix resists first. If it feels sketchy, go back to Normal Baal."] },
  75: { notes: ["Before Hell: farm NM until you’re comfortable. Don’t force Hell."], farm: ["Nightmare Baal", "Nightmare Chaos", "Nightmare Mephisto"] },
  77: { notes: ["Hell start: play like a coward. Avoid scary mods. Farm Pit first."], farm: ["Hell The Pit", "Hell Travincal (only if safe)"] },
}

function buildAllLevels(): BuildLevel[] {
  const totals = { ...BASE }
  const levels: BuildLevel[] = []
  const planStats = makeStatPlanner()

  for (let level = 1; level <= 99; level++) {
    const difficulty = difficultyForLevel(level)

    // IMPORTANT: compute spend using current totals (BEFORE applying)
    const stats = planStats(level, totals)

    // IMPORTANT: apply spend EXACTLY ONCE
    addStats(totals, stats)

    const base: BuildLevel = {
      level,
      difficulty,
      skills: skillSpendForLevel(level),
      stats,
            quests: questsForLevel(level),
      runewords: runewordsForLevel(level),
      baseTotals: cloneTotals(totals),
      gearNow: gearNowForLevel(level),
      gearNext: gearNextForLevel(level),
      merc: mercForLevel(level),
      farm: farmForLevel(level),
      notes: notesForLevel(level),
    }

    const override = OVERRIDES[level]
    levels.push({ ...base, ...(override ?? {}) })
  }

  return levels
}

export const HC_IK_MAUL_WW_DRUID: BuildPlan = {
  id: "hc-ik-maul-ww-druid",
  name: "HC IK Maul Werewolf Druid",
  hardcore: true,
  levels: buildAllLevels(),
}