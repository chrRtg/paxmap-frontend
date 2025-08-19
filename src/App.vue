<script setup lang="ts">
import { Button } from '@/components/ui/button'
import CounterTest from '@/components/CounterTest.vue'
import MapMain from '@/components/map/MapMain.vue'
</script>

<template>
  <div class="flex flex-col h-screen">
    <header class="py-4 bg-primary-500 text-white text-center">
      Sticky Header and Footer with Tailwind
    </header>
    <main class="flex-1 overflow-y-auto">
      <MapMain />
    </main>
    <footer class="py-1 bg-gray-700 text-center text-white text-sm">Tailwind is Awesome 😎</footer>
  </div>
</template>

<style scoped></style>
