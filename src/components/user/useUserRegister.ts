import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userstore'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/lib/api'

export function useUserRegisterComposable() {
  const userStore = useUserStore()
  const router = useRouter()
  const { t } = useI18n()

  onMounted(async () => {
    // the /dclogin route marks the return from the login while the router starts
    await router.isReady()
    const justLoggedIn = userStore.loginPending
    userStore.setLoginPending(false)
    await fetchUserProfile(justLoggedIn)
  })

  /**
   * Ask the API who we are. The user data in the store survives reloads, the
   * session may not, so this runs on every start of the app.
   * @param justLoggedIn greet the user and report if the login did not work
   */
  async function fetchUserProfile(justLoggedIn = false) {
    try {
      const response = await apiFetch(import.meta.env.VITE_API_URL + 'profile')
      if (response.status === 401 && !justLoggedIn) {
        return // just a visitor, apiFetch has cleared the user
      }
      if (!response.ok) {
        const errData = await response.json()
        toast.error(t('user.fetch_profile_failed', { msg: errData.message || '' }), {
          autoClose: 10000,
        })
        console.error('Fetch Profile failed:', errData)
        return
      }
      handleProfileResponse(await response.json())
      if (justLoggedIn) {
        toast.success(t('user.welcome'))
        visibilityToast()
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      toast.error(t('user.fetch_profile_failed', { msg: errorMsg }), { autoClose: 10000 })
      console.error(err)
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

  async function logout() {
    try {
      const response = await apiFetch(import.meta.env.VITE_API_URL + 'logout', { method: 'POST' })
      if (!response.ok && response.status !== 401) {
        throw new Error(String(response.status))
      }
    } catch (err) {
      // do not pretend to be logged out while the session is still alive
      const errorMsg = err instanceof Error ? err.message : String(err)
      toast.error(t('user.logout_failed', { msg: errorMsg }), { autoClose: 10000 })
      return
    }
    userStore.clearUser()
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
