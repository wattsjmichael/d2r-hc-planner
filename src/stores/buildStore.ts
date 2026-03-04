import { defineStore } from "pinia"
import { HC_IK_MAUL_WW_DRUID } from "@/data/builds/hc-ik-maul-ww-druid"
import type { BuildLevel } from "@/types/build"

export const useBuildStore = defineStore("build", {
  state: () => ({
    plan: HC_IK_MAUL_WW_DRUID,
    currentLevel: 1,
  }),
  getters: {
    current(state) {
      const found = state.plan.levels.find((l: BuildLevel) => l.level === state.currentLevel)
      return found ?? state.plan.levels[0]
    },
  },
  actions: {
    setLevel(level: number) {
      const clamped = Math.max(1, Math.min(99, Math.floor(level || 1)))
      this.currentLevel = clamped
    },
  },
})