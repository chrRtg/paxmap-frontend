<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useMapStore } from '@/stores/mapstore'
import type { PdGalleryItem } from '@/interfaces/pdgallery'

const mapStore = useMapStore()

const props = defineProps<{
  item: PdGalleryItem
  storageBaseUrl: string
  hasPrev: boolean
  hasNext: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'prev'): void
  (e: 'next'): void
}>()
</script>

<template>
  <div
    class="md:relative md:w-1/3 fixed right-0 md:top-2 top-42 w-full max-w-md md:max-w-none min-w-80 bg-neutral-900 border-2 border-neutral-600 rounded-3xl my-3 mx-5 h-[calc(100vh-12rem)] md:h-[calc(100vh-11rem)] z-50 shadow-panel flex flex-col"
  >
    <div class="p-6 flex-shrink-0">
      <div class="panel-navigation flex items-center gap-3">
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600"
          :disabled="!hasPrev"
          @click="emit('prev')"
          aria-label="$t('gallery.alt_previous')"
          title="$t('gallery.alt_previous')"
        >
          <Icon icon="material-symbols:chevron-left" width="24" height="24" />
        </button>
        <button
          type="button"
          class="text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-neutral-600"
          :disabled="!hasNext"
          @click="emit('next')"
          aria-label="$t('gallery.alt_next')"
          title="$t('gallery.alt_next')"
        >
          <Icon icon="material-symbols:chevron-right" width="24" height="24" />
        </button>

        <div class="flex-1"></div>

        <button
          type="button"
          class="ml-auto text-gray-400 bg-neutral-600 hover:bg-neutral-700 hover:text-white rounded-lg text-sm p-1.5 inline-flex items-center popup-close"
          @click="emit('close')"
          aria-label="$t('gallery.panel_close')"
          title="$t('gallery.panel_close')"
        >
          <span class="px-2 text-gray-200">{{ $t('gallery.panel_close') }}</span>
          <Icon icon="material-symbols:close" width="24" height="24" />
        </button>
      </div>
    </div>

    <div id="panel-content" class="px-6 pb-6 overflow-y-auto flex-1 min-h-0">
      <img
        :src="props.storageBaseUrl + props.item.path"
        :alt="props.item.description || 'Gallery item'"
        class="w-full rounded-lg mb-4"
      />

      <div class="space-y-4">
        <div>
          <h2 class="text-xl font-bold text-white mb-2">Categories</h2>
          <ul class="flex flex-wrap gap-2 list-none p-0 m-0">
            <li
              v-for="category in props.item.categories as Array<{
                id: string | number
                slug: string
              }>"
              :key="category.id"
              class="text-white px-2 py-1 rounded text-xs whitespace-nowrap"
              :class="'gcbadge-' + category.slug"
            >
              {{ mapStore.mapGalleryCategories[category.slug].name }}
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-lg font-semibold text-white">Location</h3>
          <p class="text-neutral-300">
            {{ props.item.pdserver.name }}
          </p>
          <p class="text-neutral-400 text-sm">({{ props.item.pdserver.region }})</p>
        </div>

        <div>
          <h3 class="text-lg font-semibold text-white">User</h3>
          <p class="text-neutral-300">{{ props.item.user.name }}</p>
        </div>

        <div>
          <h3 class="text-lg font-semibold text-white">Description</h3>
          <p class="text-neutral-300">{{ props.item.description }}</p>
        </div>
      </div>
    </div>

    <div class="panel-footer text-sm">&nbsp;</div>
  </div>
</template>

<style scoped>
.shadow-panel {
  box-shadow: 0 0 10px 9px rgba(255, 255, 255, 0.1);
}
</style>
