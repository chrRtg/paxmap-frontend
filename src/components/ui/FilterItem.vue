<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, computed } from 'vue'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import { useMapStore } from '@/stores/mapstore'
import { useUserPermissionsComposable } from '@/components/user/useUserPermissions'
import { Icon } from '@iconify/vue'

const { toggleCategory } = useMapFilterComposable()

const mapStore = useMapStore() // pinia store for map state management
const { hasPermission } = useUserPermissionsComposable()

// take care of the icon colors on hover
const hovered = ref(false)
const iconColor = computed(() => (hovered.value ? '#a47db8' : 'oklch(37.1% 0 0)'))

/**
 * gives for a catgegory the filterstate. If true, show border
 * also shows or hides the category on the map
 */
function showBorder(gs, cs) {
  return mapStore.filterstate[gs][cs]
}

// watch hasPermission('create_pdlocation') and set userCanCreate accordingly
const userCanCreate = computed(() => hasPermission('create_pdlocation'))
const userIsAdmin = computed(() => hasPermission('delete_any_pdlocation'))

// Prop for the state percentage
defineProps({
  groupSlug: String,
  categorySlug: String,
  name: String,
  icon: String,
  ltype: String,
})
</script>

<template>
  <div
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    class="flex items-center gap-1 py-1"
  >
    <div
      :class="
        showBorder(groupSlug, categorySlug)
          ? 'border border-primary-500/75'
          : 'border border-neutral-600'
      "
      class="w-[22px] h-[22px] flex items-center justify-center transition-transform hover:delay-500 hover:duration-200 duration-100 ease-in-out hover:scale-400 hover:bg-neutral-700 cursor-pointer"
    >
      <img :src="icon" class="w-[20px] h-[20px]" @click="toggleCategory(groupSlug, categorySlug)" />
    </div>
    <a
      href="#"
      @click.prevent="toggleCategory(groupSlug, categorySlug)"
      class="text-neutral-300 hover:underline hover:decoration-dotted hover:decoration-primary-500"
      >{{ name }}</a
    >
    <Icon
      v-if="(userCanCreate && ltype === 'location') || userIsAdmin"
      icon="uil:plus"
      :color="iconColor"
      class="size-6 ml-auto"
      @click="mapStore.fireLocationCreateTrigger(groupSlug, categorySlug)"
    />
  </div>
</template>
