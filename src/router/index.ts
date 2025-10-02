// src/router.js
import * as vueRouter from 'vue-router'
import MapMain from '@/views/viewMapMain.vue'
import MapSidebar from '@/views/viewMapSidebar.vue'
import Gallery from '@/views/viewGallery.vue'
import Imprint from '@/views/viewImprint.vue'
import Help from '@/views/viewHelp.vue'
import NotFound from '@/views/viewNotFound.vue'
import { useUserStore } from '@/stores/userstore'
import { useStringUtils } from '@/composables/useStringUtils'
import { useMapStore } from '@/stores/mapstore'

const routes = [
  // Redirect root to /map
  { path: '/', redirect: '/en/map' },
  {
    path: '/map',
    redirect: () => {
      const mapStore = useMapStore()
      const clang = mapStore.getLang ? mapStore.getLang : 'en'
      return `/${clang}/map`
    },
  },

  {
    path: '/:lang(en|fr|de)/map/:id(\\d+)?',
    name: 'Map',
    components: {
      default: MapMain,
      sidebar: MapSidebar,
    },
  },
  {
    path: '/dclogin',
    name: 'dclogin',
    children: [],
    beforeEnter: (
      to: vueRouter.RouteLocationNormalized,
      from: vueRouter.RouteLocationNormalized,
      next: vueRouter.NavigationGuardNext,
    ) => {
      const userStore = useUserStore()
      const { rot13 } = useStringUtils()
      const atok: string = (to.query.dcid as string) || ''
      if (atok) {
        userStore.setAtok(rot13(atok))
      }
      const mapStore = useMapStore()
      const clang = mapStore.getLang ? mapStore.getLang : 'en'
      next({ name: 'Map', params: { lang: clang } }) // or path: '/target'
    },
  },
  { path: '/:lang(en|fr|de)/gallery', name: 'Gallery', component: Gallery },
  { path: '/:lang(en|fr|de)/imprint', name: 'Imprint', component: Imprint },
  { path: '/:lang(en|fr|de)/help', name: 'Help', component: Help },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },
]

const router = vueRouter.createRouter({
  history: vueRouter.createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Global guard: normalize URL
router.beforeEach((to, from, next) => {
  let path = to.path // ignore query string for canonical

  // Remove trailing slash (except root '/')
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1)
  }

  // Enforce lowercase
  const normalized = path.toLowerCase()

  // set language from route in store
  const mapStore = useMapStore()
  const lang = to.params.lang
  if (lang) {
    mapStore.setLang(lang)
    // i18n.global.locale.value = lang;
  }

  if (normalized !== to.path) {
    next({ path: normalized, query: to.query, hash: to.hash })
  } else {
    next()
  }
})

export default router
