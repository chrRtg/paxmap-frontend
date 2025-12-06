import { useModal } from 'vue-final-modal'
import ImageUploadModalView from '@/components/ui/modals/ImageUploadModalView.vue'
import type { ProcessedFile } from './useImageUpload'

export function useImageUploadModal() {
  function openImageUploadModal(onFilesSelected?: (files: ProcessedFile[]) => void) {
    const { open, close } = useModal({
      component: ImageUploadModalView,
      attrs: {
        onDone: (files: ProcessedFile[]) => {
          onFilesSelected?.(files)
          close()
        },
        onCancel: () => close(),
      },
    })

    open()
  }

  return { openImageUploadModal }
}
