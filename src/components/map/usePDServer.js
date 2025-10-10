import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useModal } from 'vue-final-modal'
import ServerModalView from '@/components/map/modals/SelectServerModalView.vue'

export function usePDServerComposable() {
  const userStore = useUserStore()
  const mapStore = useMapStore()

  const isPrerender =
    window.navigator.userAgent.includes('Prerender') ||
    window.navigator.userAgent.includes('page-replica') // for prerender.io expand all categories for SEO

  let serverlist = {}

  const { open, close, patchOptions } = useModal({
    component: ServerModalView,
    attrs: {
      serverlist: {},
      onSelectedserver(sid) {
        pdServerSet(sid)
        close()
      },
    },
  })

  function pdServerSet(id) {
    serverlist = mapStore.pdServerList
    const found = serverlist.filter(serverlist => serverlist.id === id);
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

  function pdServerSelect() {
    patchOptions({ attrs: { serverlist: mapStore.pdServerList } })
    open()
  }

  return {
    pdServerCheck,
    pdServerSelect,
    pdServerSet,
  }
}
