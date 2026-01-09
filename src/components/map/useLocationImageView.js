import { useModal } from 'vue-final-modal'
import LocationImagesModalView from '@/components/map/modals/ShowLocationImagesModalView.vue'

export function useLocationImageViewComposable() {

  const { open, patchOptions } = useModal({
    component: LocationImagesModalView,
    attrs: {
      location_id: 0,
      location_images: [],
    },
  })

  /**
   * Handle the response from fetching location images
   * @param {*} data
   */
  function handleFetchLocationImagesResponse(data) {
    patchOptions({ attrs: { location_images: data } })
    console.log('Fetched location images:', data)
  }

  /**
   * Fetch location images from the api
   * http://localhost:8008/api/pdgallery/<location_id>
   * @param {*} location_id
   */
  async function fetchLocationImages(location_id) {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}pdgallery/${location_id}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const apiResult = await response.json()
      handleFetchLocationImagesResponse(apiResult.data)
    } catch (error) {
      console.error('Error fetching location images:', error)
      patchOptions({ attrs: { location_images: [] } })
    }
  }

  /**
   * Show location images modal
   * @param {*} location_id
   */
  function showLocationImages(location_id) {
    fetchLocationImages(location_id)
    patchOptions({ attrs: { location_id: location_id } })
    open()
  }

  return {
    showLocationImages,
  }
}
