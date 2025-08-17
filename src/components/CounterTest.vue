<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useCounterStore } from '@/stores/counter'
const store = useCounterStore()
</script>

<template>
  <h1>Counter Component</h1>

  <h2>Total Clics: {{ store.totalClicks }}</h2>

  <div class="card">
    <Button @click="store.increment('a')"> Option A clicked {{ store.options['a'] }} times </Button>
    <Button @click="store.increment('b')"> Option B clicked {{ store.options['b'] }} times </Button>
    <Button @click="store.increment('c')"> Option C clicked {{ store.options['c'] }} times </Button>
  </div>
  <div class="card">
    <Button variant="destructive" @click="store.reset()">Reset All</Button>
  </div>
</template>

<style scoped></style>
