<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, computed } from 'vue'
import { useMapFilterComposable } from '@/components/map/useMapFilter.js'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useUserPermissionsComposable } from '@/components/user/useUserPermissions'
import { useLoginRequiredModal } from '@/components/user/useLoginRequired'
const { openLoginRequiredModal } = useLoginRequiredModal()
import 'iconify-icon'

const { toggleCategory } = useMapFilterComposable()

const mapStore = useMapStore() // pinia store for map state management
const userStore = useUserStore() // pinia store for user state management
const { hasPermission } = useUserPermissionsComposable()

// take care of the icon colors on hover
const hovered = ref(false)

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

/**
 * Handles the click on the add location icon.
 * If user is logged in, fire location create trigger in map store.
 * Otherwise open login-required modal.
 */
function onAddLocationClick(groupSlug, categorySlug, ltype) {
  if (userStore.user?.id && ((userCanCreate.value && ltype === 'location') || userIsAdmin.value)) {
    mapStore.fireLocationCreateTrigger(groupSlug, categorySlug)
  } else {
    openLoginRequiredModal()
  }
}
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
    <iconify-icon
      @click.prevent="onAddLocationClick(groupSlug, categorySlug, ltype)"
      icon="uil:plus"
      width="20"
      height="20"
      class="size-6 ml-auto text-stone-700 hover:text-secondary-500"
      :title="$t('mapedit.add_marker')"
    />
  </div>
</template>
