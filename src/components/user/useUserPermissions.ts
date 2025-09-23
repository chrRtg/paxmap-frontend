import { toRaw } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'

export function useUserPermissionsComposable() {
  const userStore = useUserStore()
  const mapStore = useMapStore()

  /**
   * Check if user has a specific permission
   * @param permission permission string to check
   * @returns
   */
  function hasPermission(permission: string): boolean {
    const userPermissions = (toRaw(userStore.getPermissions) as string[]) || []
    if (userPermissions.length === 0) {
      return false
    }
    return Object.values(userPermissions).includes(permission)
  }

  /**
   * Check if user is owner of a specific location, then he can edit/delete it
   * @param locationId ID of the location to check ownership for
   * @returns
   */
  function isOwnerOfLocation(locationId: number): boolean {
    type Location = { iamowner?: number }
    const location = mapStore.mapDataFlat[locationId] as Location | undefined
    if (location && location.iamowner === 1) {
      return true
    }
    return false
  }

  /**
   *  Check if location is a marker location
   * @param locationId ID of the location to check
   * @returns
   */
  function isMarkerLocation(locationId: number): boolean {
    type Location = { loc_type?: string }
    const location = mapStore.mapDataFlat[locationId] as Location | undefined
    if (location && location.loc_type === 'location') {
      return true
    }
    return false
  }

  /**
   *  Check if location is a text location (e.g. Region Name)
   * @param locationId ID of the location to check
   * @returns
   */
  function isTextLocation(locationId: number): boolean {
    type Location = { loc_type?: string }
    const location = mapStore.mapDataFlat[locationId] as Location | undefined
    if (location && location.loc_type === 'text') {
      return true
    }
    return false
  }

  return {
    hasPermission,
    isOwnerOfLocation,
    isMarkerLocation,
    isTextLocation,
  }
}
