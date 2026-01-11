import { onMounted } from 'vue'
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

  onMounted(async () => {
    if (mapStore.pdServerList.length > 0) return // already loaded
    const serversList = await loadServerData()
    if (serversList) {
      mapStore.pdServerList = serversList
    }
  })

  const { open, close, patchOptions } = useModal({
    component: ServerModalView,
    attrs: {
      serverlist: [],
      serverreq: false,
      onSelectedserver(sid: string) {
        pdServerSet(Number(sid))
        close()
      },
    },
  })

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

  function pdServerSelect(serverreq: boolean = false) {
    patchOptions({
      attrs: {
        serverlist: mapStore.pdServerList.map((server) => ({
          id: server.id.toString(),
          name: server.name,
          region: server.region,
        })),
        serverreq: serverreq,
      },
    })
    open()
  }

  /**
   * Load server data from API
   * @returns
   */
  async function loadServerData(): Promise<ServerAPI[] | null> {
    try {
      const response = await fetch(import.meta.env.VITE_API_URL + 'pdservers')

      if (!response.ok) {
        if (response.status === 404) {
          console.warn('Server List not found')
          return null
        }
        throw new Error(`Failed to fetch server list: ${response.status}`)
      }

      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('Invalid response format')
      }

      const data: ServerAPI[] = await response.json()

      return data // Data confirmed received and valid
    } catch (error) {
      if (error instanceof TypeError) {
        console.error('Network error:', error)
      } else if (error instanceof SyntaxError) {
        console.error('JSON parse error:', error)
      } else {
        console.error('Fetch error:', error)
      }
      return null
    }
  }

  return {
    pdServerCheck,
    pdServerSelect,
    pdServerSet,
  }
}
