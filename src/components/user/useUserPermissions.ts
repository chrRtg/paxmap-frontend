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

  return {
    hasPermission,
    isOwnerOfLocation,
  }
}
