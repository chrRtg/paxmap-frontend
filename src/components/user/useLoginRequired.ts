import { useModal } from 'vue-final-modal'
import { useUserStore } from '@/stores/userstore'
import LoginRequiredModalView from '@/components/user/modals/LoginRequiredModalView.vue'

export function useLoginRequiredModal() {
  const userStore = useUserStore()

  function openLoginRequiredModal(pdlocationId?: number) {
    userStore.setDirectlocation(pdlocationId)
    const { open, destroy } = useModal({
      component: LoginRequiredModalView,
      attrs: {
        onDclogin(val?: boolean) {
          if (val) {
            // logut curren user first
            logout()
            // the page is left now; closing the modal here would run onClosed and
            // forget the location to return to after the login
            window.location.href = import.meta.env.VITE_API_URL + 'auth/discord'
          }
        },
        onClosed: () => {
          userStore.setDirectlocation(null)
          destroy()
        },
      } as Record<string, unknown>,
    })

    open()
  }

  function logout() {
    clearUser()
    window.location.reload() // simple reload to reset all states and map
  }

  function clearUser() {
    userStore.setAtok('')
    userStore.setUserName('')
    userStore.setUser({})
    userStore.setPermissions({})
    userStore.setRoles([])
    userStore.setGuild([])
  }

  return { openLoginRequiredModal }
}
