import { toRaw } from 'vue'
import { useUserStore } from '@/stores/userstore'

export function useUserPermissionsComposable() {
  const userStore = useUserStore()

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

  return {
    hasPermission,
  }
}
