import { useModal } from 'vue-final-modal'
import ImageUploadModalView from '@/components/map/modals/ImageUploadModalView.vue'

export function useImageUploadModal() {
  function openImageUploadModal() {
    const { open, destroy } = useModal({
      component: ImageUploadModalView,
      attrs: {
        onClose: () => {
          console.log('onCancel called, closing modal')
          destroy()
        },
      } as Record<string, unknown>,
    })

    open()
  }

  return { openImageUploadModal }
}
