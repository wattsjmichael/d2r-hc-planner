<script setup lang="ts">
import { computed } from "vue"
import { useBuildStore } from "@/stores/buildStore"

const store = useBuildStore()

const level = computed({
  get: () => store.currentLevel,
  set: (v: number) => store.setLevel(v),
})

function nudge(delta: number) {
  store.setLevel(store.currentLevel + delta)
}
</script>

<template>
  <div class="w-full md:w-[360px] bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 shadow-sm">
    <div class="flex items-center justify-between">
      <div class="text-xs uppercase tracking-widest text-zinc-400">Level</div>

      <div class="flex items-center gap-2">
        <button
          class="px-2.5 py-1 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition"
          @click="nudge(-1)"
          aria-label="Level down"
        >
          −
        </button>

        <input
          class="w-20 text-center px-2 py-1 rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-600"
          type="number"
          min="1"
          max="99"
          v-model.number="level"
        />

        <button
          class="px-2.5 py-1 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition"
          @click="nudge(1)"
          aria-label="Level up"
        >
          +
        </button>
      </div>
    </div>

    <div class="mt-3">
      <input
        class="w-full accent-zinc-300"
        type="range"
        min="1"
        max="99"
        v-model.number="level"
      />
      <div class="mt-2 flex items-center justify-between text-xs text-zinc-500">
        <span>1</span>
        <span>Normal → NM → Hell</span>
        <span>99</span>
      </div>
    </div>
  </div>
</template>