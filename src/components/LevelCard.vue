<script setup lang="ts">
import { computed } from "vue"
import { useBuildStore } from "@/stores/buildStore"

const store = useBuildStore()

const diffPill = computed(() => {
  const d = store.current.difficulty
  if (d === "Normal") return "bg-emerald-900/40 text-emerald-300 border-emerald-700"
  if (d === "Nightmare") return "bg-amber-900/40 text-amber-300 border-amber-700"
  return "bg-rose-900/40 text-rose-300 border-rose-700"
})
</script>

<template>
  <div class="bg-zinc-900/50 border border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
    <div class="p-6 border-b border-zinc-800">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-3">
            <div class="text-xl font-bold">Level {{ store.current.level }}</div>
            <div
              class="text-xs font-semibold px-2.5 py-1 rounded-full border"
              :class="diffPill"
            >
              {{ store.current.difficulty }} • Hardcore
            </div>
          </div>
          <div class="text-sm text-zinc-400">
            Quick view of what to do right now.
          </div>
        </div>

        <div class="text-sm text-zinc-300">
          <div class="font-semibold text-zinc-200">Base totals (no items)</div>
          <div class="text-zinc-400">
            STR {{ store.current.baseTotals.str }} •
            DEX {{ store.current.baseTotals.dex }} •
            VIT {{ store.current.baseTotals.vit }} •
            ENE {{ store.current.baseTotals.ene }}
          </div>
        </div>
      </div>
    </div>

    <div class="p-6 grid lg:grid-cols-12 gap-5">
      <!-- Left column -->
      <section class="lg:col-span-6 space-y-5">
        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Skills (spend this level)</h2>
          <ul class="mt-2 list-disc ml-5 text-zinc-300">
            <li v-for="s in store.current.skills" :key="s">{{ s }}</li>
          </ul>
        </div>

        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Stats (spend this level)</h2>
          <ul class="mt-2 list-disc ml-5 text-zinc-300">
            <li v-if="store.current.stats.str">+{{ store.current.stats.str }} Strength</li>
            <li v-if="store.current.stats.dex">+{{ store.current.stats.dex }} Dexterity</li>
            <li v-if="store.current.stats.vit">+{{ store.current.stats.vit }} Vitality</li>
            <li v-if="store.current.stats.ene">+{{ store.current.stats.ene }} Energy</li>
            <li v-if="Object.keys(store.current.stats).length === 0">No stat spend noted</li>
          </ul>
        </div>

        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Merc</h2>
          <div class="mt-2 text-zinc-300">{{ store.current.merc ?? "None yet" }}</div>
        </div>
      </section>

      <!-- Right column -->
      <section class="lg:col-span-6 space-y-5">
        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Gear Now</h2>
          <ul class="mt-2 list-disc ml-5 text-zinc-300">
            <li v-for="g in store.current.gearNow" :key="g">{{ g }}</li>
          </ul>
        </div>

        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Gear Next</h2>
          <ul class="mt-2 list-disc ml-5 text-zinc-300">
            <li v-for="g in store.current.gearNext" :key="g">{{ g }}</li>
          </ul>
        </div>

        <div class="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
          <h2 class="text-sm font-semibold text-zinc-200">Where to farm</h2>
          <ul class="mt-2 list-disc ml-5 text-zinc-300">
            <li v-for="f in store.current.farm" :key="f">{{ f }}</li>
          </ul>
        </div>

        <div class="panel">
  <div class="panel-h">
    <div class="panel-t">Quests / Objectives</div>
    <div class="label">Progress</div>
  </div>
  <div class="panel-b">
    <ul class="list">
      <li v-for="q in store.current.quests" :key="q">
        <span class="dot"></span>
        <span>{{ q }}</span>
      </li>
    </ul>
  </div>
</div>

<div class="panel">
  <div class="panel-h">
    <div class="panel-t">Runes / Runewords</div>
    <div class="label">Targets</div>
  </div>
  <div class="panel-b">
    <ul class="list">
      <li v-for="r in store.current.runewords" :key="r">
        <span class="dot"></span>
        <span>{{ r }}</span>
      </li>
    </ul>
  </div>
</div>
      </section>

      <!-- Full width warnings -->
      <section class="lg:col-span-12">
        <div class="rounded-xl border border-rose-900/50 bg-rose-950/20 p-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-sm font-semibold text-rose-200">Hardcore notes</h2>
            <div class="text-xs text-rose-300/80">If it feels sketchy, bail.</div>
          </div>
          <ul class="mt-2 list-disc ml-5 text-rose-100/90">
            <li v-for="n in store.current.notes" :key="n">{{ n }}</li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>