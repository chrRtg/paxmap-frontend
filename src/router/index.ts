// src/router.ts
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import MapMain from '@/views/viewMapMain.vue'
import Gallery from '@/views/viewGallery.vue'
import Imprint from '@/views/viewImprint.vue'
import Help from '@/views/viewHelp.vue'
import NotFound from '@/views/viewNotFound.vue'

export enum RouteNames {
  Map = 'Map',
  Gallery = 'Gallery',
  Imprint = 'Imprint',
  Help = 'Help',
  NotFound = 'NotFound',
}

export interface RouteParams {
  [RouteNames.Map]: { id?: number }
  [RouteNames.Gallery]: undefined
  [RouteNames.Imprint]: undefined
  [RouteNames.Help]: undefined
  [RouteNames.NotFound]: undefined
}

const routes: RouteRecordRaw[] = [
  // Redirect root to /map
  { path: '/', redirect: '/map' },

  {
    path: '/map/:id(\\d+)?',
    name: RouteNames.Map,
    component: MapMain,
    props: (route) => ({ id: route.params.id ? Number(route.params.id) : null }),
  },
  { path: '/gallery', name: RouteNames.Gallery, component: Gallery },
  { path: '/imprint', name: RouteNames.Imprint, component: Imprint },
  { path: '/help', name: RouteNames.Help, component: Help },
  { path: '/:pathMatch(.*)*', name: RouteNames.NotFound, component: NotFound },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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

  if (normalized !== to.path) {
    next({ path: normalized, query: to.query, hash: to.hash })
  } else {
    next()
  }
})

export default router
