import { watch } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'


export function useMapCRUDComposable() {
  const mapStore = useMapStore()
  const userStore = useUserStore()

  function createLocation(groupSlug, categorySlug) {
    console.log('createLocation', groupSlug, categorySlug)
  }

  function editLocation(evt) {
    console.log('editLocation', evt.target.options)
  }

  function deleteLocation() {
    console.log('deleteLocation')
  }

  return {
    createLocation,
    editLocation,
    deleteLocation,
  }
}
