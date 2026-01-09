<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useUserStore } from '@/stores/userstore'
import type { PdGalleryItem } from '@/interfaces/pdgallery'
import { useLoginRequiredModal } from '@/components/user/useLoginRequired'

defineProps<{
  item: PdGalleryItem
}>()

const emit = defineEmits<{
  vote: [id: number, vote: number]
}>()

const { openLoginRequiredModal } = useLoginRequiredModal()
const userStore = useUserStore()

/**
 * Emit vote event or open login-Required modal if not logged in
 */
function emitVote(id: number, vote: -1 | 1) {
  if (!userStore.hasUser) {
    openLoginRequiredModal()
    return
  }
  emit('vote', id, vote)
}
</script>

<template>
  <div class="flex gap-2 flex-shrink-0">
    <button
      class="border-1 border-gray-600 hover:bg-gray-700 hover:border-green-600 text-white px-3 py-2 mt-1 rounded text-sm whitespace-nowrap cursor-pointer flex items-center gap-1"
      @click.stop="emitVote(item.id, 1)"
      :aria-label="$t('gallery.like')"
    >
      <Icon
        :icon="item.plusvotes ? 'flowbite:thumbs-up-solid' : 'flowbite:thumbs-up-outline'"
        width="16"
        height="16"
        :class="item.uservote === 1 ? 'text-secondary-500' : ''"
      />
      <span class="text-xs">{{ item.plusvotes ? item.plusvotes : $t('gallery.like') }}</span>
    </button>
    <button
      class="border-1 border-gray-600 hover:bg-gray-700 hover:border-red-600 text-white px-3 py-2 mt-1 rounded text-sm whitespace-nowrap cursor-pointer flex items-center gap-1"
      @click.stop="emitVote(item.id, -1)"
      :aria-label="$t('gallery.dislike')"
    >
      <Icon
        :icon="item.minusvotes ? 'flowbite:thumbs-down-solid' : 'flowbite:thumbs-down-outline'"
        width="16"
        height="16"
        :class="item.uservote === -1 ? 'text-secondary-500' : ''"
      />
      <span class="text-xs">{{ item.minusvotes ? item.minusvotes : '' }}</span>
    </button>
  </div>
</template>
