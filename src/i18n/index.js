import { createI18n } from "vue-i18n";
import en from './locales/en.json'
import de from './locales/de.json'
import fr from './locales/fr.json'
import es from './locales/es.json'
import pl from './locales/pl.json'

const messages = {
  en,
  de,
  fr,
  es,
  pl
}


const i18n = createI18n({
  locale: import.meta.env.VITE_DEFAULT_LOCALE,
  fallbackLocale: import.meta.env.VITE_FALLBACK_LOCALE,
  legacy: false,
  globalInjection: true,
  messages
})

export default i18n
