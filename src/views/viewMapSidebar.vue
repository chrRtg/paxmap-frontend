<script setup>
import { ref, watch, computed } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useAsideStore } from '@/stores/aside'
import { IconCaretRightFilled } from '@tabler/icons-vue'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'

const mapStore = useMapStore() // pinia store for map state management
const asideStore = useAsideStore()

const { initMapFilter, showMapLayer, hideMapLayer } = useMapFilterComposable()

const filterReady = ref(false)

// wait until the map data has been fetched from the API and processed
watch(
  () => mapStore.loaded,
  (newValue, oldValue) => {
    asideStore.setHasAside()
    initMapFilter()
    filterReady.value = true
  },
)

// Track expanded/collapsed state by group.tid
const expanded = ref(new Set())

function toggleFilterCategory(tid) {
  if (expanded.value.has(tid)) {
    expanded.value.delete(tid)
  } else {
    expanded.value.add(tid)
  }
  // Force reactivity because Set is not deeply reactive
  expanded.value = new Set(expanded.value)
}

function toggleCategory(groupSlug, categorySlug) {
  // toggle value
  mapStore.filterstate[groupSlug][categorySlug] = !mapStore.filterstate[groupSlug][categorySlug]
  if (mapStore.filterstate[groupSlug][categorySlug]) {
    showMapLayer(groupSlug, categorySlug)
  } else {
    hideMapLayer(groupSlug, categorySlug)
  }
}

// gives for a catgegory the filterstate. If true, show border
const showBorder = computed(() => {
  return (group, category) => {
    console.log('showBorder', group, category, mapStore.filterstate[group][category])
    return mapStore.filterstate[group][category]
  }
})

function trueFilterstate(group, category) {
  console.log('trueFilterstate', group, category)
  mapStore.filterstate[group][category] = true
}

function falseFilterstate(group, category) {
  console.log('falseFilterstate', group, category)
  mapStore.filterstate[group][category] = false
}
</script>

<template>
  <nav class="sticky top-0 bg-neutral-800 p-4 text-white">
    <h2 class="text-lg font-bold mb-2">Map Sidebar</h2>
    <ol>
      <li>
        <a href="#" @click="trueFilterstate('animals', 'bear')">bear on</a>
      </li>
      <li><a href="#" @click="falseFilterstate('animals', 'bear')">bear off</a></li>
      <li><a href="#" @click="trueFilterstate('flowers', 'batflower')">batflower on</a></li>
      <li><a href="#" @click="falseFilterstate('flowers', 'batflower')">batflower off</a></li>
    </ol>

    <div v-if="filterReady">
      <p>Map is loaded and ready!</p>
      <h2 class="text-lg font-bold text-neutral-200">Filters</h2>
      <ul>
        <li v-for="group in mapStore.mapCategories" :key="group.tid" class="mt-2">
          <div class="flex items-center gap-1">
            <button @click="toggleFilterCategory(group.tid)" aria-label="Toggle category list">
              <IconCaretRightFilled
                class="transition-transform duration-350 size-5"
                :class="{ 'rotate-90': expanded.has(group.tid) }"
              />
            </button>
            <a href="#" @click.prevent="toggleFilterCategory(group.tid)" class="text-neutral-300">
              {{ group.name }}
            </a>
          </div>
          <!-- Categories list shown below, not in flex row -->
          <transition
            enter-active-class="transition-all duration-300 ease-in-out"
            leave-active-class="transition-all duration-300 ease-in-out"
            enter-from-class="max-h-0 opacity-0 overflow-hidden"
            enter-to-class="max-h-screen opacity-100 overflow-visible"
            leave-from-class="max-h-screen opacity-100 overflow-visible"
            leave-to-class="max-h-0 opacity-0 overflow-hidden"
          >
            <ul v-if="expanded.has(group.tid)" class="ml-6 mt-1 text-sm">
              <li v-for="cat in Object.values(group.categories)" :key="cat.id">
                <div class="flex items-center gap-1 py-1">
                  <div
                    :class="showBorder(group.slug, cat.slug) ? 'border border-primary-700' : ''"
                    class="w-[28px] h-[28px] flex items-center justify-center"
                  >
                    <img :src="cat.icon" class="w-[24px] h-[24px]" />
                  </div>
                  <a
                    href="#"
                    @click.prevent="toggleCategory(group.slug, cat.slug)"
                    class="text-neutral-300"
                    >{{ cat.name }}</a
                  >
                </div>
              </li>
            </ul>
          </transition>
        </li>
      </ul>
    </div>
  </nav>
</template>
