<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, computed, onMounted, toRaw, nextTick } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { Icon } from '@iconify/vue'

const userStore = useUserStore()
const mapStore = useMapStore()

// Prop for the state percentage
const props = defineProps({
  itemnum: {
    type: [String, Number],
    required: true,
  },
})

const presetName = ref('')
let loadedPreset = null // the filterstate stored for this preset item
const hasPreset = ref(false) // true if a preset is stored in the user store for this itemnum and it has data

onMounted(() => {
  initPreset()
})

// take care of the icon colors on hover
const hovered = ref(false)
const iconColor = computed(() => (hovered.value ? '#a47db8' : 'oklch(37.1% 0 0)'))

/**
 * Initialize the preset by checking if it exists in the user store
 * also calles if the preset is saved or deleted to update the viusal state
 */
function initPreset() {
  const preset = userStore.getFilterPreset[props.itemnum]
  if (preset && preset.presetID) {
    presetName.value = preset.presetName
    loadedPreset = toRaw(preset.data)
    hasPreset.value = true
  } else {
    presetName.value = `Preset ${props.itemnum}`
    hasPreset.value = false
  }
}

/**
 * Save the current filter state as a preset in the user store
 */
function savePreset() {
  const preset = {
    presetID: props.itemnum,
    presetName: presetName.value,
    data: userStore.getFilterState,
  }
  userStore.setFilterPreset(props.itemnum, preset)
  loadedPreset = toRaw(userStore.getFilterState) // update filter preset bound to this component
  nextTick(() => {
    initPreset()
  })
}

/**
 * Delete the preset from the user store
 */
function deletePreset() {
  userStore.setFilterPreset(props.itemnum, {})
  nextTick(() => {
    initPreset()
  })
}

/**
 * Activate the preset by applying its filter state to the map store
 */
function activatePreset() {
  if (loadedPreset) {
    mapStore.setFilterState(loadedPreset)
    mapStore.mapDataChanged++ // trigger filter update
  }
}
</script>

<template>
  <div
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    class="flex items-center gap-1 py-1"
  >
    <Icon
      icon="iconamoon:edit-thin"
      :color="iconColor"
      :class="{ invisible: !hasPreset }"
      class="size-6 ml-5"
      title="edit preset"
    />
    <div class="text-sm">
      <a
        v-if="hasPreset"
        href="#"
        title="select preset"
        @click.prevent="activatePreset"
        class="text-primary-500 hover:underline hover:decoration-dotted hover:decoration-primary-500"
        >{{ presetName }}</a
      >
      <span v-else class="text-neutral-300" title="no preset stored yet">{{ presetName }}</span>
    </div>

    <Icon
      @click.prevent="deletePreset"
      icon="material-symbols:delete-forever-outline"
      :class="{ invisible: !hasPreset }"
      :color="iconColor"
      class="size-6 ml-auto mr-1"
      title="delete preset"
    />
    <Icon
      @click.prevent="savePreset"
      icon="material-symbols:save-outline"
      :color="iconColor"
      class="size-6"
      title="save preset"
    />
  </div>
</template>
