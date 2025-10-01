import { useMapStore } from '@/stores/mapstore'
import { useModal } from 'vue-final-modal'
import LanguageModalView from '@/components/map/modals/SelectLanguageModalView.vue'

export function useLanguageComposable() {
  const mapStore = useMapStore()

  let PDLanguages = [
    { id: 'en', name: 'English', flag: 'gb-ukm' },
    { id: 'fr', name: 'Français', flag: 'fr' },
    { id: 'de', name: 'Deutsch', flag: 'de' },
  ]

  const { open, close, patchOptions } = useModal({
    component: LanguageModalView,
    attrs: {
      languagelist: PDLanguages,
      onSelectedlanguage(sid) {
        mapStore.setLang(sid)
        window.location.href = import.meta.env.VITE_BASE_URL + sid + '/map'
        close()
      },
    },
  })

  function langSelect() {
    patchOptions({ attrs: { languagelist: PDLanguages } })
    open()
  }

  return {
    langSelect,
  }
}
