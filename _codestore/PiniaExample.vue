<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { Minus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

import { useCounterStore } from './stores/counter'

const counter = useCounterStore()
const increment = () => counter.increment()
const decrement = () => counter.decrement()
const reset = () => counter.reset()
</script>

<template>
  <h1 class="bg-secondary-900 text-white p-5">Hello Tailwind CSS!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
  <div class="counter">
    <Button @click="decrement">
      <Minus />
    </Button>
    <span>Count: {{ counter.count }}</span>
    <Button @click="increment">
      <Plus />
    </Button>
    <Button @click="reset" class="reset">Reset</Button>
  </div>
  <div>
    <Button variant="destructive"> Secondary </Button>
    <Button>
      <ThumbsUp fill="blue" strokeWidth="{0}" class="w-4 h-4 mr-2" /> Login with Email
    </Button>
  </div>
</template>

<style scoped></style>
