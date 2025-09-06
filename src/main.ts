import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVfm } from 'vue-final-modal'
import 'vue-final-modal/style.css'
import { createHead } from '@unhead/vue/client'
import VueSidePanel from 'vue3-side-panel'
import 'vue3-side-panel/dist/vue3-side-panel.css'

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
app.mount('#app')
