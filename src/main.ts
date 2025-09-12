import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVfm } from 'vue-final-modal'
import 'vue-final-modal/style.css'
import { createHead } from '@unhead/vue/client'
import VueSidePanel from 'vue3-side-panel'
import 'vue3-side-panel/dist/vue3-side-panel.css'
import Vue3Toastify, { toast, type ToastContainerOptions } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)
const head = createHead()

app.use(createPinia())
const vfm = createVfm()

app.use(router)
app.use(vfm)
app.use(VueSidePanel)
app.use(head)
app.use(Vue3Toastify, {
  autoClose: 3000,
  position: toast.POSITION.BOTTOM_RIGHT,
  dangerouslyHTMLString: true,
  theme: 'dark',
  newestOnTop: true,
  clearOnUrlChange: true,
} as ToastContainerOptions)
app.mount('#app')
