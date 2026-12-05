import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVfm } from 'vue-final-modal'
import 'vue-final-modal/style.css'
import { createHead } from '@unhead/vue/client'
import VueSidePanel from 'vue3-side-panel'
import linkifyDirective from '@/directives/linkify'
import 'vue3-side-panel/dist/vue3-side-panel.css'
import Vue3Toastify, { toast, type ToastContainerOptions } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
// @ts-expect-error No types available
import SimpleTypeahead from 'vue3-simple-typeahead'
import 'vue3-simple-typeahead/dist/vue3-simple-typeahead.css' //Optional default CSS
import i18n from './i18n'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)
const head = createHead()

app.use(createPinia())
const vfm = createVfm()

app.directive('linkify', linkifyDirective)
app.use(router)
app.use(i18n)
app.use(vfm)
app.use(VueSidePanel)
app.use(SimpleTypeahead)
app.use(head)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: toast.POSITION.BOTTOM_RIGHT,
  dangerouslyHTMLString: false,
  theme: 'dark',
  newestOnTop: true,
  clearOnUrlChange: true,
} as ToastContainerOptions)
sessionStorage.removeItem('atok') // left over from the former token login
app.mount('#app')
