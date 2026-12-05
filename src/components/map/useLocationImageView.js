import { reactive } from 'vue'
import { useModal } from 'vue-final-modal'
import LocationImagesModalView from '@/components/map/modals/ShowLocationImagesModalView.vue'

export function useLocationImageViewComposable() {

  const modalState = reactive({ location_id: 0, location_images: [] })

  const { open } = useModal({
    component: LocationImagesModalView,
    attrs: () => ({ ...modalState }),
  })

  /**
   * Handle the response from fetching location images
   * @param {*} data
   */
  function handleFetchLocationImagesResponse(data) {
    modalState.location_images = data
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
      modalState.location_images = []
    }
  }

  /**
   * Show location images modal
   * @param {*} location_id
   */
  function showLocationImages(location_id) {
    fetchLocationImages(location_id)
    modalState.location_id = location_id
    open()
  }

  return {
    showLocationImages,
  }
}
