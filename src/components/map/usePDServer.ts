import { onMounted, reactive } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useModal } from 'vue-final-modal'
import ServerModalView from '@/components/map/modals/SelectServerModalView.vue'

export interface ServerAPI {
  id: number
  region: string
  name: string
  created_at: string // Format: "YYYY-MM-DD HH:MM:SS"
  updated_at: string // Format: "YYYY-MM-DD HH:MM:SS"
  position: number | null
}

export function usePDServerComposable() {
  const userStore = useUserStore()
  const mapStore = useMapStore()

  const isPrerender = window.navigator.userAgent.includes('Prerender') // for prerender.io expand all categories for SEO

  let serverlist: ServerAPI[] = []

  const modalState = reactive({
    serverlist: [] as { id: string; name: string; region: string }[],
    serverreq: false,
  })

  const { open, close } = useModal({
    component: ServerModalView,
    attrs: () => ({
      ...modalState,
      onSelectedserver(sid: string) {
        pdServerSet(Number(sid))
        close()
      },
    }),
  })

  /**
   * Set the selected server in the user store
   * @param id
   */
  function pdServerSet(id: number) {
    serverlist = mapStore.pdServerList
    const found = serverlist.filter((serverlist) => serverlist.id === id)
    if (found.length !== 0) {
      userStore.server = {
        id: id,
        name: `${found[0].name} - ${found[0].region}`,
      }
    }
  }

  /**
   * Check if a server is selected, if not open the server select modal
   * (not for prerender.io)
   */
  function pdServerCheck() {
    if ((userStore.server === null || userStore.server.id === 0) && !isPrerender) {
      pdServerSelect()
    }
  }

  /**
   * Open the server select modal
   * @param serverreq
   */
  function pdServerSelect(serverreq: boolean = false) {
    modalState.serverlist = mapStore.pdServerList.map((server) => ({
      id: server.id.toString(),
      name: server.name,
      region: server.region,
    }))
    modalState.serverreq = serverreq
    open()
  }

  return {
    pdServerCheck,
    pdServerSelect,
    pdServerSet,
  }
}
