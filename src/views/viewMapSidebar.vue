<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, watch, onActivated, computed } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { Icon } from '@iconify/vue'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import { useInitMapComposable } from '@/components/map/useInitMap.js'
import { useMapHistoryComposable } from '@/components/map/useMapHistory.js'
import { usePDServerComposable } from '@/components/map/usePDServer.ts'
import PercentageIcon from '@/components/ui/PercentageIcon.vue'
import FilterItem from '@/components/ui/FilterItem.vue'
import PresetItem from '@/components/ui/PresetItem.vue'

const mapStore = useMapStore() // pinia store for map state management
const asideStore = useAsideStore()
const userStore = useUserStore()

const { initMapFilter, toggleFilterCategorySelection, renderFilterState } = useMapFilterComposable()
const { reqestMapLocation } = useInitMapComposable()
const { addMapHistoryEntry } = useMapHistoryComposable()
const { pdServerSelect } = usePDServerComposable()

const catLookup = ref(null) // data source for typeahead search
const isPrerender = window.navigator.userAgent.includes('Prerender') // for prerender.io expand all categories for SEO

// wait until the map data has been fetched from the API and processed
watch(
  () => mapStore.mapLoaded,
  () => {
    asideStore.setHasAside()
    initMapFilter()

    mapStore.filterLoaded = true // inform wathchers that filter is ready
    catLookup.value = Object.values(mapStore.getMapCategoriesLookup) // now categories are available, set lookup for typeahead as array

    if (isPrerender) {
      asideStore.open() // expand sidebar for prerendering
    }
  },
)

onActivated(() => {
  if (mapStore.filterLoaded) {
    asideStore.setHasAside()
  }
})

// Track expanded/collapsed state by group.tid
const expanded = ref(new Set())

/**
 * Open or close category group in the Sidebar
 * @param tid
 */
function toggleFilterCategoryVisibility(tid) {
  // first check if the category group is map specific and if a server is selected
  const fcitem = filteredCategories.value.find((item) => item.tid === tid)
  if (!fcitem) {
    console.warn('Category group with tid', tid, 'not found in filteredCategories')
    return
  }
  if (
    fcitem.mapspec !== 0 &&
    (!userStore.server || userStore.server.length === 0 || userStore.server.id === 0)
  ) {
    // if the category group is map specific and no server is selected, force server selection
    pdServerSelect(true) // force server selection if mapspec
    return false
  }

  // now perform expand/collapse
  if (expanded.value.has(tid)) {
    expanded.value.delete(tid)
  } else {
    expanded.value.add(tid)
  }
  // Force reactivity because Set is not deeply reactive
  expanded.value = new Set(expanded.value)
}

function doToggleFilterCategorySelection(slug) {
  const fcitem = filteredCategories.value.find((item) => item.slug === slug)
  if (!fcitem) {
    console.warn('Category group with tid', tid, 'not found in filteredCategories')
    return
  }
  if (
    fcitem.mapspec !== 0 &&
    (!userStore.server || userStore.server.length === 0 || userStore.server.id === 0)
  ) {
    // if the category group is map specific and no server is selected, force server selection
    pdServerSelect(true) // force server selection if mapspec
    return false
  }
  console.log('Toggling filter category selection for', slug)
  toggleFilterCategorySelection(slug)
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
    for (const [categorySlug] of Object.entries(cgvalue)) {
      if (categorySlug.startsWith('_')) {
        continue
      }
      mapStore.filterstate[groupSlug][categorySlug] = allFiltersToggle
    }
  }
  renderFilterState()
}

/**
 * Check if a category group is map specific and if the user has selected a server
 * If no server is selected, hide map specific categories
 * @param mapspec - mapspec of a category group
 */
// function checkIfMapSpec(mapspec) {
//   if (mapspec) {
//     if (userStore.server.id > 0) {
//       return true
//     } else {
//       return false
//     }
//   } else {
//     return true
//   }
// }

const typeAhead = ref(null)
const lastTypeAheadInput = ref('')

/**
 *  Select item from typeahead
 * @param item - selected item from typeahead
 */
function selectItemTypeAhead(item) {
  mapStore.setFilterForceShow(item.ct, item.slug)
  addMapHistoryEntry(item.slug)
}
/**
 * Input event handler for typeahead (track last input)
 * @param event
 */
function onInputTypeAhead(event) {
  lastTypeAheadInput.value = event.input
}
/**
 * Keyup enter event handler for typeahead (manual submit)
 * @param event
 */
function submitTypeAhead() {
  if (/^\d{1,6}$/.test(lastTypeAheadInput.value)) {
    reqestMapLocation(parseInt(lastTypeAheadInput.value))
  }
  onFocusTypeAhead()
}

// clear typeeahead input on focus
function onFocusTypeAhead() {
  typeAhead.value.clearInput()
  lastTypeAheadInput.value = ''
}

// Computed property to filter categories based on mapspec and user server selection
const filteredCategories = computed(() => {
  // Guard: mapStore.mapCategories must be an object
  if (
    !mapStore.mapCategories ||
    typeof mapStore.mapCategories !== 'object' ||
    Array.isArray(mapStore.mapCategories)
  )
    return []

  // Guard: userStore.server must be set up
  if (!userStore.server || typeof userStore.server.id !== 'number') return []

  // Convert object to array, filter by checkMapSpec, and sort by order
  return (
    Object.values(mapStore.mapCategories)
      //    .filter((group) => checkIfMapSpec(group.mapspec))
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  )
})
</script>

<template>
  <nav class="sticky top-0 bg-neutral-800 p-3 text-white">
    <div v-if="mapStore.filterLoaded">
      <!--   Search bar Start -->
      <div class="mb-5">
        <vue3-simple-typeahead
          ref="typeAhead"
          @keyup.enter="submitTypeAhead"
          id="typeahead_id"
          :placeholder="$t('mapfilter.searchtext')"
          :items="catLookup"
          @selectItem="selectItemTypeAhead"
          @onInput="onInputTypeAhead"
          @onFocus="onFocusTypeAhead"
          :minInputLength="1"
          :itemProjection="
            (item) => {
              return item.name
            }
          "
          class="w-full px-2 py-1 text-white bg-secondary-900/60 focus:outline-none focus:ring-1 focus:ring-secondary-500"
        >
        </vue3-simple-typeahead>
      </div>
      <!--   Search bar End -->
      <!-- History START -->
      <div class="flex items-center gap-1 text-neutral-300" aria-label="Toggle category group list">
        <Icon icon="tabler:history" color="var(--color-secondary-500)" class="size-6" />
        <h2 class="text-lg font-bold text-neutral-300">{{ $t('mapfilter.history') }}</h2>
      </div>
      <ul class="ml-6 mt-1 text-sm">
        <li v-for="(item, index) in userStore.getHistory" :key="index">
          <FilterItem
            :groupSlug="mapStore.mapCategoriesLookup[item].ct"
            :categorySlug="item"
            :name="mapStore.mapCategoriesLookup[item].name"
            :icon="mapStore.mapCategoriesLookup[item].icon"
            :ltype="mapStore.mapCategoriesLookup[item].type"
          />
        </li>
      </ul>
      <!-- History END -->
      <!-- Preset START -->
      <div class="flex items-center gap-1 text-neutral-300 mt-2">
        <Icon icon="tabler:filter-star" color="var(--color-secondary-500)" class="size-6" />
        <h2 class="text-lg font-bold text-neutral-300">{{ $t('mapfilter.presets') }}</h2>
      </div>
      <div>
        <PresetItem itemnum="1" />
        <PresetItem itemnum="2" />
        <PresetItem itemnum="3" />
      </div>
      <!-- Filter START -->
      <div
        class="flex items-center gap-1 text-neutral-300 mt-2"
        @click="toggleFilterAll()"
        aria-label="Toggle category group list"
      >
        <Icon icon="tabler:filter-filled" color="var(--color-secondary-500)" class="size-6" />
        <h2 class="text-lg font-bold text-neutral-300">{{ $t('mapfilter.filter') }}</h2>
        <button>
          <PercentageIcon
            :percent="allFiltersToggleP"
            class="inline ml-2 size-5"
            color="var(--color-secondary-500)"
          />
        </button>
      </div>
      <ul>
        <li v-for="group in filteredCategories" :key="group.tid" class="mt-2">
          <div class="flex items-center gap-1 text-neutral-300">
            <button
              @click.stop="toggleFilterCategoryVisibility(group.tid)"
              aria-label="Toggle category list"
            >
              <Icon
                icon="tabler:caret-right-filled"
                class="transition-transform duration-350 size-5"
                :class="{ 'rotate-90': expanded.has(group.tid) }"
              />
            </button>
            <a
              href="#"
              @click.stop="toggleFilterCategoryVisibility(group.tid)"
              class="hover:underline hover:decoration-dotted hover:decoration-primary-500"
              >{{ group.name }}</a
            >

            <button
              @click="doToggleFilterCategorySelection(group.slug)"
              aria-label="Show/Hide all in category"
            >
              <PercentageIcon
                :percent="mapStore.filterstate[group.slug]._state"
                class="inline ml-2 size-5 align-[-15%] brightness-75"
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
            <ul v-if="expanded.has(group.tid) || isPrerender" class="ml-6 mt-1 text-sm">
              <li
                v-for="cat in Object.values(group.categories).sort((a, b) =>
                  a.name.localeCompare(b.name),
                )"
                :key="cat.id"
              >
                <FilterItem
                  :groupSlug="group.slug"
                  :categorySlug="cat.slug"
                  :name="cat.name"
                  :icon="cat.icon"
                  :ltype="cat.type"
                />
              </li>
            </ul>
          </transition>
        </li>
      </ul>
    </div>
    <!-- Filter END -->
  </nav>
</template>

<style>
.simple-typeahead .simple-typeahead-list {
  border: 1px solid var(--color-secondary-500) !important;
}

.simple-typeahead-list-item {
  background-color: var(--color-stone-800) !important;
  border: none !important;
  padding: 0.25rem 0.5rem !important;
}

.simple-typeahead-list-item-active {
  background-color: var(--color-secondary-800) !important;
  border: 1px solid var(--color-secondary-500) !important;
  border: none !important;
}
</style>
