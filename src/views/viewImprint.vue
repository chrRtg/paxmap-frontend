<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'

const asideStore = useAsideStore()
const userStore = useUserStore() // pinia store for user state management
const route = useRoute()

const pageTitle = 'PaxmaP - Imprint and Privacy Policy'
const pageDescription =
  'Imprint and Privacy Policy for PaxmaP. PaxmaP is the ultimate interactive map for the Pax Dei MMO.'
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/imprint`,
    },
  ],
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:image', content: `${window.location.origin}/paxmap-preview.png` },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:alt', content: pageTitle },
    { property: 'og:url', content: `${window.location.origin}${route.path}` },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${window.location.origin}/paxmap-preview.png` },
    { name: 'twitter:image:alt', content: pageTitle },
    { name: 'twitter:image:width', content: '1200' },
    { name: 'twitter:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
})

onActivated(() => {
  asideStore.setHasNoAside()
})
</script>

<template>
  <div class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2>Imprint</h2>
        <div class="mb-4"><strong>Website Owner</strong><br />RtgQuack</div>
        <div class="mb-4">
          <strong>Contact</strong><br />Email: rtgquack (at) paxtools (dot) info
        </div>
        <div class="mb-4">
          <strong>Note</strong><br />All intellectual property and assets related to Pax Dei are
          owned by MAINFRAME INDUSTRIES. This site is fan-made and not affiliated with Pax Dei or
          MAINFRAME.
        </div>
      </div>
      <div>
        <h2>Privacy Policy</h2>
        <div class="mb-4">By using our website, you agree to this Privacy Policy.</div>
        <div class="mb-4">
          <strong>Data Collection</strong><br />PaxmaP does not use tracking cookies and does not
          store or track personal information.
        </div>
        <div class="mb-4">
          <strong>Data Minimization</strong><br />We store as little data as possible.
          <ul>
            <li>If you log in, your username is stored on our server.</li>
            <li>Locations you add are linked to your user record.</li>
            <li>
              Filters, history, presets, guild membership, language, and settings are stored only in
              your browser
            </li>
          </ul>
        </div>
        <div class="mb-4">
          <strong>Log Files </strong><br />Our webserver records requests, including your IP
          address, to log files. If an issue occurs, some data may be saved to help us fix it. No
          private data is collected in this process. In case of a security incident, all available
          data may be collected to secure evidence.
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped>
h1 {
  font-size: 3rem;
  font-weight: bold;
  color: rgb(221, 117, 30);
}

h2 {
  font-size: 1.6rem;
  color: rgb(221, 117, 30);
}

strong {
  color: rgb(96, 52, 16);
}

ul {
  list-style-type: disc;
  margin-left: 2rem;
  margin-bottom: 1rem;
}
</style>
