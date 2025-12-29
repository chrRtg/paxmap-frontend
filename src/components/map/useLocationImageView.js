import { useModal } from 'vue-final-modal'
import LocationImagesModalView from '@/components/map/modals/ShowLocationImagesModalView.vue'

export function useLocationImageViewComposable() {

  const { open, patchOptions } = useModal({
    component: LocationImagesModalView,
    attrs: {
      location_id: 0,
    },
  })

  function showLocationImages(location_id) {
    patchOptions({ attrs: { location_id: location_id } })
    open()
  }

  return {
    showLocationImages,
  }
}
