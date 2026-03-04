<script setup lang="ts">
import LevelPicker from "@/components/LevelPicker.vue"
import LevelCard from "@/components/LevelCard.vue"
</script>

<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-100">
    <main class="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <header class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="space-y-1">
          <div class="text-xs uppercase tracking-widest text-zinc-400">D2R Hardcore Planner</div>
          <h1 class="text-2xl md:text-3xl font-extrabold leading-tight">
            IK Maul Werewolf Druid
          </h1>
          <div class="text-sm text-zinc-400">
            Step-by-step leveling, gear, merc, and farm route.
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden md:block h-10 w-px bg-zinc-800"></div>
          <LevelPicker />
        </div>
      </header>

      <LevelCard />
      <footer class="pt-2 text-xs text-zinc-500">
        Hardcore rule: if it feels sketchy, it is sketchy. Leave and farm.
      </footer>
    </main>
  </div>
</template>