<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'

const asideStore = useAsideStore()
const userStore = useUserStore() // pinia store for user state management
const route = useRoute()
const { t } = useI18n()

const pageTitle = t('pages.imprint.title')
const pageDescription = t('pages.imprint.desc')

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
    {
      rel: 'alternate',
      hreflang: 'en-US',
      href: 'https://map.paxtools.info/en/imprint',
    },
    {
      rel: 'alternate',
      hreflang: 'de',
      href: 'https://map.paxtools.info/de/imprint',
    },
    {
      rel: 'alternate',
      hreflang: 'fr',
      href: 'https://map.paxtools.info/fr/imprint',
    },
    {
      rel: 'alternate',
      hreflang: 'es',
      href: 'https://map.paxtools.info/es/imprint',
    },
    {
      rel: 'alternate',
      hreflang: 'pl',
      href: 'https://map.paxtools.info/pl/imprint',
    },
  ],
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:image', content: `${window.location.origin}/paxmap-preview.jpg` },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:alt', content: pageTitle },
    { property: 'og:url', content: `${window.location.origin}${route.path}` },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${window.location.origin}/paxmap-preview.jpg` },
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
    <div class="mb-8 p-4 border-b border-gray-200 dark:border-gray-700 italic">
      <p>
        All intellectual property and assets related to the
        <a
          href="https://playpaxdei.com/"
          target="_blank"
          rel="noopener noreferrer"
          class="underline"
          >Pax Dei Game</a
        >
        are reserved by
        <a
          href="https://themainframe.com//"
          target="_blank"
          rel="noopener noreferrer"
          class="underline"
          >MAINFRAME INDUSTRIES</a
        >. This site is fan-made and not affiliated with the Pax Dei game or MAINFRAME INDUSTRIES.
      </p>

      <div class="my-4">
        <strong>
          By using this website, you agree to our Terms of Use & Image Rights and the Privacy
          Policy.</strong
        >
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2>Imprint</h2>
        <div class="mb-4">
          <strong>Website Owner</strong><br />
          RtgQuack
        </div>
        <div class="mb-4">
          <strong>Contact</strong><br />
          Email: rtgquack (at) paxtools (dot) info<br />
          Discord:
          <a href="https://discord.gg/qPz5JD4NWG" target="_blank" class="underline"
            >https://discord.gg/qPz5JD4NWG</a
          >
        </div>

        <h2 class="mt-8">Terms of Use & Image Rights</h2>
        <div class="mb-4">
          <strong>Usage Restrictions</strong><br />
          All images uploaded to and displayed on PaxmaP are for private and non-commercial use
          only. Commercial use of these images by third parties is strictly prohibited.
        </div>
        <div class="mb-4">
          <strong>Grant of Rights</strong><br />
          By uploading an image to PaxmaP, you confirm that you hold the necessary rights to that
          image. You grant the operator of PaxmaP the right to store and display the image on this
          platform.
        </div>
        <div class="mb-4">
          <strong>Special Rights for Mainframe Industries</strong><br />
          By uploading content to PaxmaP, the developer of Pax Dei,
          <strong>"Mainframe Industries,"</strong> is expressly granted the right to use depictions
          of the PaxmaP platform as well as the user-uploaded images for promotional and advertising
          purposes related to the game <em>Pax Dei</em>.
        </div>
      </div>

      <div>
        <h2>Privacy Policy</h2>
        <div class="mb-4">
          <strong>Data Collection</strong><br />
          PaxmaP does not use tracking cookies and does not store or track personal information for
          marketing purposes.
        </div>
        <div class="mb-4">
          <strong>Data Minimization</strong><br />
          We store as little data as possible:
          <ul class="list-disc ml-5 mt-2">
            <li>If you log in, your username is stored on our server.</li>
            <li>Locations and images you add are linked to your user record.</li>
            <li>
              Filters, history, presets, guild membership, language, and settings are stored locally
              in your browser (Local Storage).
            </li>
          </ul>
        </div>
        <div class="mb-4">
          <strong>Image Content</strong><br />
          When uploading images, please ensure they do not contain personal real-life data (such as
          faces of real people) without their explicit consent.
        </div>
        <div class="mb-4">
          <strong>Log Files</strong><br />
          Our webserver records requests, including your IP address, in log files. This data is used
          for troubleshooting and security. In the event of a security incident, this data may be
          used to secure evidence.
        </div>
        <div class="mb-4">
          <strong>Your Rights</strong><br />
          You have the right to request information about your stored data, as well as the right to
          request its correction or deletion at any time. Please contact us via the details provided
          in the Imprint.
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
