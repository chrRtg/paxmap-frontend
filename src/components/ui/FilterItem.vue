<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import { useMapStore } from '@/stores/mapstore'

const { toggleCategory } = useMapFilterComposable()
const mapStore = useMapStore() // pinia store for map state management

/**
 * gives for a catgegory the filterstate. If true, show border
 * also shows or hides the category on the map
 */
function showBorder(gs, cs) {
  return mapStore.filterstate[gs][cs]
}

// Prop for the state percentage
defineProps({
  groupSlug: String,
  categorySlug: String,
  name: String,
  icon: String,
})
</script>

<template>
  <div class="flex items-center gap-1 py-1">
    <div
      :class="showBorder(groupSlug, categorySlug) ? 'border border-primary-500/75' : ''"
      class="w-[24px] h-[24px] flex items-center justify-center transition-transform hover:delay-500 hover:duration-200 duration-100 ease-in-out hover:scale-400 hover:bg-neutral-700 cursor-pointer"
    >
      <img :src="icon" class="w-[22px] h-[22px]" @click="toggleCategory(groupSlug, categorySlug)" />
    </div>
    <a
      href="#"
      @click.prevent="toggleCategory(groupSlug, categorySlug)"
      class="text-neutral-300 hover:underline hover:decoration-dotted hover:decoration-primary-500"
      >{{ name }}</a
    >
  </div>
</template>
