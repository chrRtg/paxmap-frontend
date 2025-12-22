import { useModal } from 'vue-final-modal'
import ImageUploadModalView from '@/components/map/modals/ImageUploadModalView.vue'

export function useImageUploadModal() {
  function openImageUploadModal(locationPdId?: number) {
    const { open, destroy } = useModal({
      component: ImageUploadModalView,
      attrs: {
        locationPdId: locationPdId,
        onClosed: () => {
          destroy()
        },
      } as Record<string, unknown>,
    })

    open()
  }

  return { openImageUploadModal }
}
