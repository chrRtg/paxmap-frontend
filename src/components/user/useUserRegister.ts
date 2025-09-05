import { watch, computed } from 'vue'
import { useUserStore } from '@/stores/userstore'

export type FormData = {
  username: string
  password: string
}

export function useUserRegisterComposable() {
  const userStore = useUserStore()

  // if atok changes, refetch profile
  const sAtok = computed(() => userStore.atok)
  watch(sAtok, (newValue, oldValue) => {
    console.log('######## watch ATOK', newValue)
    handleLoginStage()
  })

  function handleLoginStage() {
    if (userStore.getAtok) {
      // fetch user profile if token exists
      fetchUserProfile()
    } else {
      clearUser()
    } // Placeholder for any actions needed during login stage
  }

  async function login(formData: FormData) {
    logout() // clear previous state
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
        // tbd TOAST
        console.error('Login failed:', errData)
        clearUser()
        // errorMessage.value = errData.message || 'Login failed.'
        return
      }
      const loginData = await response.json()
      // handle success (store token, redirect, etc.)
      //console.log('Login success:', data)
      handleLoginResponse(loginData)
      fetchUserProfile()
    } catch (err) {
      // tbd TOAST
      //errorMessage.value = 'Server error.'
      console.error(err)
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
    userStore.setAvatar('')
    userStore.setUser({})
    userStore.setPermissions({})
    userStore.setRoles([])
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
        // tbd TOAST
        console.error('Fetch Profile failed:', errData)
        clearUser()
        // errorMessage.value = errData.message || 'Login failed.'
        return
      }
      const profileResponse = await response.json()
      // handle success (store token, redirect, etc.)
      handleProfileResponse(profileResponse)
      //handleSuccesfulLogin(loginData)
    } catch (err) {
      // tbd TOAST
      //errorMessage.value = 'Server error.'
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
  }
  return {
    login,
    logout,
    fetchUserProfile,
  }
}
