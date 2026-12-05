import { watch, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'

export function useUserRegisterComposable() {
  const userStore = useUserStore()
  const { t } = useI18n()

  // if atok changes, refetch profile
  const sAtok = computed(() => userStore.atok)
  watch(sAtok, () => {
    handleLoginStage()
  })

  onMounted(() => {
    // Your code here, runs when component is "loaded" (mounted)
    if (!userStore.getAtok || userStore.getAtok.length === 0) {
      clearUser()
    }
  })

  function handleLoginStage() {
    if (userStore.getAtok && userStore.getAtok.length > 0) {
      // fetch user profile if token exists
      fetchUserProfile()
    } else {
      clearUser()
    } // Placeholder for any actions needed during login stage
  }

  function clearUser() {
    userStore.setAtok('')
    userStore.setUserName('')
    userStore.setUser({})
    userStore.setPermissions({})
    userStore.setRoles([])
    userStore.setGuild([])
  }

  async function fetchUserProfile() {
    try {
      const response = await fetch(import.meta.env.VITE_API_URL + 'profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: 'Bearer ' + userStore.getAtok,
        },
      })
      if (!response.ok) {
        const errData = await response.json()
        toast.error(t('user.fetch_profile_failed', { msg: errData.message || '' }), {
          autoClose: 10000,
        })
        console.error('Fetch Profile failed:', errData)
        clearUser()
        return
      }
      const profileResponse = await response.json()
      // handle success (store token, redirect, etc.)
      handleProfileResponse(profileResponse)
      toast.success(t('user.welcome'))
      visibilityToast()
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      toast.error(t('user.fetch_profile_failed', { msg: errorMsg }), { autoClose: 10000 })
      console.error(err)
      clearUser()
    }
  }
  interface ProfileResponse {
    user: Record<string, unknown>
    permissions: Record<string, unknown>
    roles: unknown[]
  }

  function handleProfileResponse(profileResponse: ProfileResponse) {
    userStore.setUser(profileResponse.user)
    userStore.setPermissions(profileResponse.permissions)
    userStore.setRoles(profileResponse.roles)
  }

  function logout() {
    clearUser()
    window.location.reload() // simple reload to reset all states and map
  }

  function visibilityToast() {
    let msg = ''
    switch (userStore.markervisibility) {
      case 'me':
        msg = t('user.markervisibility_own')
        break
      case 'clan':
        msg = t('user.markervisibility_clan')
        break
      default:
        msg = t('user.markervisibility_all')
    }
    toast.info(msg + ' ' + t('user.markervisibility_change'), {
      autoClose: 10000,
    })
  }

  return {
    logout,
    fetchUserProfile,
  }
}
