import { reactive } from 'vue'
import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import guildModalView from '@/components/map/modals/SelectGuildModalView.vue'

export function useGuildComposable() {
  const userStore = useUserStore()

  let guildlist = {}

  const modalState = reactive({ guildlist: [] })

  const { open, close } = useModal({
    component: guildModalView,
    attrs: () => ({
      ...modalState,
      onSelectedguild(sid) {
        guildSet(sid)
        close()
      },
    }),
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
    modalState.guildlist = guildlist
    open()
  }

  return {
    guildSelect,
    guildSet,
  }
}
