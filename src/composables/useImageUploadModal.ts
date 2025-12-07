import { useModal } from 'vue-final-modal'
import ImageUploadModalView from '@/components/ui/modals/ImageUploadModalView.vue'
import type { ProcessedFile } from './useImageUpload'

export function useImageUploadModal() {
  function openImageUploadModal(
    onFilesSelected?: (files: ProcessedFile[], description: string) => void,
  ) {
    const { open, destroy } = useModal({
      component: ImageUploadModalView,
      attrs: {
        onDone: (files: ProcessedFile[], description: string) => {
          console.log('onDone called with files:', files, 'and description:', description)
          if (onFilesSelected) {
            onFilesSelected(files, description)
          }
          destroy()
        },
        onCancel: () => {
          console.log('onCancel called, closing modal')
          destroy()
        },
      },
    })

    open()
  }

  return { openImageUploadModal }
}
