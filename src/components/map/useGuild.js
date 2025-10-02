import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import guildModalView from '@/components/map/modals/SelectGuildModalView.vue'

export function useGuildComposable() {
  const userStore = useUserStore()

  let guildlist = {}

  const { open, close, patchOptions } = useModal({
    component: guildModalView,
    attrs: {
      guildlist: {},
      onSelectedguild(sid) {
        guildSet(sid)
        close()
      },
    },
  })

  function guildSet(id) {
    guildlist = JSON.parse(userStore.getUser.guild_list);
    const found = guildlist.filter(guildlist => guildlist.id === id);
    if (found.length !== 0) {
      userStore.guild = {
        id: id,
        name: `${found[0].name}`,
      }
    }
  }

  function guildSelect() {
    guildlist = JSON.parse(userStore.getUser.guild_list);
    patchOptions({ attrs: { guildlist: guildlist } })
    open()
  }

  return {
    guildSelect,
    guildSet,
  }
}
