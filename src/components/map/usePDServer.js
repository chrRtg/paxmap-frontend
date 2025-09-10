import { ref } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useMapStore } from '@/stores/mapstore'
import { useModal } from 'vue-final-modal'
import ServerModalView from '@/components/map/modals/SelectServerModalView.vue'

export function usePDServerComposable() {
  const userStore = useUserStore()
  const mapStore = useMapStore()

  let serverlist = {}

  const { open, close, patchOptions } = useModal({
    component: ServerModalView,
    attrs: {
      serverlist: {},
      onSelectedserver(sid) {
        const found = serverlist.filter(serverlist => serverlist.id === sid);
        userStore.server = {
          id: sid,
          name: `${found[0].name} - ${found[0].region}`,
        }
        close()
      },
    },
  })

  function pdServerCheck() {
    if (userStore.server === null || userStore.server.id === 0) {
      pdServerSelect()
    }
  }

  function pdServerSelect() {
    patchOptions({ attrs: { serverlist: mapStore.pdServerList } })
    serverlist = mapStore.pdServerList
    open()
  }

  return {
    pdServerCheck, pdServerSelect
  }
}
