<script setup lang="ts">
import { Button } from '@/components/ui/button'
import CounterTest from '@/components/CounterTest.vue'
</script>

<template>
  <h1 class="bg-secondary-900 text-white p-5">Hello Tailwind CSS!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>

  <div>
    <Button variant="destructive"> Secondary </Button>
    <Button>Login with Email</Button>
  </div>
  <CounterTest />
</template>

<style scoped></style>
