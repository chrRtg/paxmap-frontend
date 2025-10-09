import { watch, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { toast } from 'vue3-toastify'
import { getCurrentInstance } from 'vue'

export type FormData = {
  username: string
  password: string
}

export function useUserRegisterComposable() {
  const userStore = useUserStore()
  const { proxy } = getCurrentInstance()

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

  async function login(formData: FormData) {
    clearUser() // clear previous state
    try {
      const response = await fetch(import.meta.env.VITE_API_URL + 'login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.username,
          password: formData.password,
        }),
        // credentials: 'include', // include if using cookie/session auth
      })
      if (!response.ok) {
        const errData = await response.json()
        console.error('Login failed:', errData)
        const errorMsg = proxy.$t('user.login_failed', {
          msg: errData.message || proxy.$t('user.unknown_error'),
        })
        toast.error(errorMsg)
        clearUser()
        // errorMessage.value = errData.message || 'Login failed.'
        return
      }
      const loginData = await response.json()
      // handle success (store token, redirect, etc.)
      handleLoginResponse(loginData)
      //fetchUserProfile() ATOK watch will call it anyhow
    } catch (err) {
      console.error('Fetch Profile failed: ', err)
      const errorMsg = err instanceof Error ? err.message : String(err)
      toast.error(proxy.$t('user.fetch_profile_failed', { msg: errorMsg }))
      clearUser()
    }
  }

  interface LoginResponse {
    data: {
      token: string
      name: string
    }
  }

  function handleLoginResponse(loginData: LoginResponse) {
    userStore.setAtok(loginData.data.token)
    userStore.setUserName(loginData.data.name)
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
        toast.error(proxy.$t('user.fetch_profile_failed', { msg: errData.message || '' }))
        console.error('Fetch Profile failed:', errData)
        clearUser()
        return
      }
      const profileResponse = await response.json()
      // handle success (store token, redirect, etc.)
      handleProfileResponse(profileResponse)
      toast.success(proxy.$t('user.welcome'))
      visibilityToast()
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      toast.error(proxy.$t('user.fetch_profile_failed', { msg: errorMsg }))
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
        msg = proxy.$t('user.markervisibility_own')
        break
      case 'clan':
        msg = proxy.$t('user.markervisibility_clan')
        break
      default:
        msg = proxy.$t('user.markervisibility_all')
    }
    toast.info(msg + ' ' + proxy.$t('user.markervisibility_change'), {
      autoClose: 10000,
    })
  }

  return {
    login,
    logout,
    fetchUserProfile,
  }
}
