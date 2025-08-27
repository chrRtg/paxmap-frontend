<script setup>
import { ref, watch, computed } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useAsideStore } from '@/stores/aside'
import { IconCaretRightFilled, IconFilter } from '@tabler/icons-vue'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import PercentageIcon from '@/components/ui/usePercentageIcon.vue'

const mapStore = useMapStore() // pinia store for map state management
const asideStore = useAsideStore()

const {
  initMapFilter,
  toggleFilterCategorySelection,
  toggleCategory,
  trueFilterstate,
  falseFilterstate,
  renderFilterState,
} = useMapFilterComposable()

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

/**
 * Open or close category group in the Sidebar
 * @param tid
 */
function toggleFilterCategoryVisibility(tid) {
  if (expanded.value.has(tid)) {
    expanded.value.delete(tid)
  } else {
    expanded.value.add(tid)
  }
  // Force reactivity because Set is not deeply reactive
  expanded.value = new Set(expanded.value)
}

const allFiltersToggleP = ref(100)
let allFiltersToggle = true

/**
 * Toggle all categories on or off
 */
function toggleFilterAll() {
  allFiltersToggle = !allFiltersToggle
  allFiltersToggleP.value = allFiltersToggle ? 100 : 0
  for (const [groupSlug, cgvalue] of Object.entries(mapStore.filterstate)) {
    mapStore.filterstate[groupSlug]['_state'] = allFiltersToggle ? 100 : 0
    for (const [categorySlug, cvalue] of Object.entries(cgvalue)) {
      if (categorySlug.startsWith('_')) {
        continue
      }
      mapStore.filterstate[groupSlug][categorySlug] = allFiltersToggle
    }
  }
  renderFilterState()
}

/**
 * gives for a catgegory the filterstate. If true, show border
 * also shows or hides the category on the map
 */
const showBorder = computed(() => {
  return (groupSlug, categorySlug) => {
    return mapStore.filterstate[groupSlug][categorySlug]
  }
})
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
      <!-- Filter START -->
      <div
        class="flex items-center gap-1 text-neutral-300"
        @click="toggleFilterAll()"
        aria-label="Toggle category group list"
      >
        <IconFilter color="var(--color-secondary-500)" />
        <h2 class="text-lg font-bold text-neutral-300">Filters</h2>
        <button>
          <PercentageIcon
            :percent="allFiltersToggleP"
            class="inline ml-2 size-6"
            color="var(--color-secondary-500)"
          />
        </button>
      </div>
      <ul>
        <li v-for="group in mapStore.mapCategories" :key="group.tid" class="mt-2">
          <div class="flex items-center gap-1 text-neutral-300">
            <button
              @click="toggleFilterCategoryVisibility(group.tid)"
              aria-label="Toggle category list"
            >
              <IconCaretRightFilled
                class="transition-transform duration-350 size-5"
                :class="{ 'rotate-90': expanded.has(group.tid) }"
              />
            </button>
            <a href="#" @click.prevent="toggleFilterCategoryVisibility(group.tid)" class="">{{
              group.name
            }}</a>

            <button
              @click="toggleFilterCategorySelection(group.slug)"
              aria-label="Show/Hide all in category"
            >
              <PercentageIcon
                :percent="mapStore.filterstate[group.slug]._state"
                class="inline ml-2 size-5 align-[-15%]"
                color="var(--color-primary-600)"
              />
            </button>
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
                    class="w-[24px] h-[24px] flex items-center justify-center transition-transform hover:delay-500 hover:duration-200 duration-100 ease-in-out hover:scale-400 hover:bg-neutral-700 cursor-pointer"
                  >
                    <img
                      :src="cat.icon"
                      class="w-[22px] h-[22px]"
                      @click.prevent="toggleCategory(group.slug, cat.slug)"
                    />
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
    <!-- Filter END -->
  </nav>
</template>
