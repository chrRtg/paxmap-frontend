import { useUserStore } from '@/stores/userstore'
import { useModal } from 'vue-final-modal'
import LanguageModalView from '@/components/map/modals/SelectLanguageModalView.vue'

export function useLanguageComposable() {
  const userStore = useUserStore()

  let PDLanguages = [
    { id: 'en', name: 'English', flag: 'gb-ukm' },
    { id: 'fr', name: 'Français', flag: 'fr' },
    { id: 'de', name: 'Deutsch', flag: 'de' },
    { id: 'es', name: 'Español', flag: 'es' },
    { id: 'pl', name: 'Polski', flag: 'pl' },
  ]

  const { open, close, patchOptions } = useModal({
    component: LanguageModalView,
    attrs: {
      languagelist: PDLanguages,
      onSelectedlanguage(sid) {
        userStore.setLanguage(sid)
        window.location.href = import.meta.env.VITE_BASE_URL + sid + '/map'
        close()
      },
    },
  })

  function langSelect() {
    patchOptions({ attrs: { languagelist: PDLanguages } })
    open()
  }

  function getLanguageName(langId) {
    let lang = PDLanguages.find((l) => l.id === langId)
    return lang ? lang.name : 'Unknown'
  }

  return {
    langSelect,
    getLanguageName,
  }
}
