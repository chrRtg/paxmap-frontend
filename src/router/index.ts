// src/router.js
import * as vueRouter from 'vue-router'
import MapMain from '@/views/viewMapMain.vue'
import MapSidebar from '@/views/viewMapSidebar.vue'
import NotFound from '@/views/viewNotFound.vue'
import { useUserStore } from '@/stores/userstore'
import { useStringUtils } from '@/composables/useStringUtils'
import i18n from '@/i18n'

const routes = [
  // Redirect root to /map
  {
    path: '/',
    redirect: () => {
      const userStore = useUserStore()
      return `/${userStore.getLanguage}/gallery`
    },
  },
  {
    path: '/map/:id(\\d+)',
    redirect: (to: vueRouter.RouteLocationGeneric) => {
      const userStore = useUserStore()
      const target = `/${userStore.getLanguage}/map/${to.params.id}`
      return target
    },
  },
  {
    path: '/map',
    redirect: () => {
      const userStore = useUserStore()
      return `/${userStore.getLanguage}/map`
    },
  },
  {
    path: '/gallery',
    redirect: () => {
      const userStore = useUserStore()
      return `/${userStore.getLanguage}/gallery`
    },
  },
  {
    path: '/help',
    redirect: () => {
      const userStore = useUserStore()
      return `/${userStore.getLanguage}/help`
    },
  },

  {
    path: '/:lang(en|fr|de|es|pl)/map/:id(\\d+)?',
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
      // console.log('dclogin, redirect to /' + userStore.getLanguage + '/map')
      next({ name: 'Map', params: { lang: userStore.getLanguage } }) // or path: '/target'
    },
  },
  {
    path: '/:lang(en|fr|de|es|pl)/gallery',
    name: 'Gallery',
    component: () => import('@/views/viewGallery.vue'),
  },
  {
    path: '/:lang(en|fr|de|es|pl)/imprint',
    name: 'Imprint',
    component: () => import('@/views/viewImprint.vue'),
  },
  {
    path: '/:lang(en|fr|de|es|pl)/help',
    name: 'Help',
    component: () => import('@/views/viewHelp.vue'),
  },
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
  const userStore = useUserStore()
  const lang = to.params.lang
  if (lang) {
    userStore.setLanguage(lang)
    i18n.global.locale.value = lang
  }

  if (normalized !== to.path) {
    next({ path: normalized, query: to.query, hash: to.hash })
  } else {
    next()
  }
})

export default router
