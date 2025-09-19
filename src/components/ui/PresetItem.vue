<!-- eslint-disable vue/block-lang -->
// eslint-disable-next-line vue/block-lang, vue/block-lang, vue/block-lang
<script setup>
import { ref, computed, onMounted, nextTick, useTemplateRef, toRaw } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { onClickOutside } from '@vueuse/core'
import { Icon } from '@iconify/vue'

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
const editMode = ref(false) // true if the preset name is being edited

onMounted(() => {
  initPreset()
})

// take care of the icon colors on hover
const hovered = ref(false)
const iconColor = computed(() => (hovered.value ? '#a47db8' : 'oklch(37.1% 0 0)'))

// Save data to localStorage (not reactive)
function saveToLocalStorage(num, preset) {
  const data = localStorage.getItem('filterpreset') // pull array of all presets
  const storedPresets = data ? JSON.parse(data) : []
  storedPresets[num] = preset // update the preset at the correct index
  localStorage.setItem('filterpreset', JSON.stringify(storedPresets))
}

// Get data from localStorage (not reactive)
function loadPresetFromLocalStorage(num) {
  const data = localStorage.getItem('filterpreset')
  const preset = JSON.parse(data)

  if (preset && preset[num]) {
    return preset[num]
  }
  return null
}

/**
 * Initialize the preset by checking if it exists in the user store
 * also calles if the preset is saved or deleted to update the viusal state
 */
function initPreset() {
  const preset = loadPresetFromLocalStorage(props.itemnum)
  if (preset && preset.data) {
    presetName.value = preset.presetName
    loadedPreset = preset.data
    hasPreset.value = true
  } else {
    presetName.value = `Preset ${props.itemnum}`
    hasPreset.value = false
  }
}

/**
 * Save the current filter state as a preset in the user store
 */
function savePreset(useLoaded = false) {
  nextTick(() => {
    const preset = {
      presetID: props.itemnum,
      presetName: presetName.value,
      data: useLoaded ? toRaw(mapStore.filterstate) : loadedPreset,
    }
    saveToLocalStorage(props.itemnum, preset)
  })
  nextTick(() => {
    initPreset()
  })
}

/**
 * Delete the preset from the user store
 */
function deletePreset() {
  saveToLocalStorage(props.itemnum, {})
  nextTick(() => {
    initPreset()
  })
}

/**
 * Activate the preset by applying its filter state to the map store
 */
function activatePreset() {
  const preset = loadPresetFromLocalStorage(props.itemnum)
  if (preset && preset.data) {
    mapStore.setFilterState(preset.data)
    mapStore.mapDataChanged++ // trigger filter update
  }
}

/* ########### Edit mode for preset name ########### */

const newPresetName = ref('') // input v-model for the new preset name
const presetInput = useTemplateRef('preset-input') // ref for the input element
const presetDiv = useTemplateRef('preset-div') // ref for the div containing the input element
onClickOutside(presetDiv, () => cancelEditMode()) // onCLick outside of the input, cancel edit mode

/**
 * Activate edit mode, focus and select the input field
 */
function activateEditMode() {
  editMode.value = true
  nextTick(() => {
    newPresetName.value = presetName.value
    presetInput.value.focus()
    presetInput.value.select()
  })
}

/**
 * Cancel edit mode, do not save changes
 */
function cancelEditMode() {
  editMode.value = false
}

function saveEditMode() {
  editMode.value = false
  if (newPresetName.value.trim() !== '' && newPresetName.value.trim() !== presetName.value) {
    presetName.value = newPresetName.value.trim()
    savePreset(true) // save the preset with the new name, but keep the loaded data
  }
}
</script>

<template>
  <div
    v-if="!editMode"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    class="flex items-center gap-1 py-1"
  >
    <Icon
      @click.prevent="activateEditMode"
      icon="ri:edit-line"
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
  <div v-else ref="preset-div" class="ml-6">
    <input
      v-model="newPresetName"
      ref="preset-input"
      class="w-full px-2 py-1 text-white text-sm bg-neutral-700 focus:outline-none focus:ring-1 focus:ring-secondary-500"
      @keydown.enter="saveEditMode"
      @keydown.esc="cancelEditMode"
    />
  </div>
</template>
