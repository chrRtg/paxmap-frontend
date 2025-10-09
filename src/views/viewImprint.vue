<!-- eslint-disable vue/block-lang -->
<script setup>
import { onActivated } from 'vue'
import { useAsideStore } from '@/stores/aside'
import { useUserStore } from '@/stores/userstore'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { getCurrentInstance } from 'vue'

const asideStore = useAsideStore()
const userStore = useUserStore() // pinia store for user state management
const route = useRoute()
const { proxy } = getCurrentInstance()

const pageTitle = proxy.$t('pages.imprint.title')
const pageDescription = proxy.$t('pages.imprint.desc')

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
  <div v-if="userStore.getLanguage === 'en'" class="overflow-auto p-5">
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
  <!-- ### GERMAN VERSION ### -->
  <div v-if="userStore.getLanguage === 'de'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2>Impressum</h2>
        <div class="mb-4"><strong>Website-Betreiber</strong><br />RtgQuack</div>
        <div class="mb-4">
          <strong>Kontakt</strong><br />E-Mail: rtgquack (at) paxtools (dot) info
        </div>
        <div class="mb-4">
          <strong>Hinweis</strong><br />Alle geistigen Eigentumsrechte und Vermögenswerte im
          Zusammenhang mit Pax Dei gehören MAINFRAME INDUSTRIES. Diese Seite ist von Fans erstellt
          und steht in keiner Verbindung zu Pax Dei oder MAINFRAME.
        </div>
      </div>
      <div>
        <h2>Datenschutzrichtlinie</h2>
        <div class="mb-4">
          Durch die Nutzung unserer Website stimmen Sie dieser Datenschutzrichtlinie zu.
        </div>
        <div class="mb-4">
          <strong>Datenerfassung</strong><br />PaxmaP verwendet keine Tracking-Cookies und speichert
          oder verfolgt keine personenbezogenen Daten.
        </div>
        <div class="mb-4">
          <strong>Datenminimierung</strong><br />Wir speichern so wenige Daten wie möglich.
          <ul>
            <li>Wenn Sie sich anmelden, wird Ihr Benutzername auf unserem Server gespeichert.</li>
            <li>Standorte, die Sie hinzufügen, sind mit Ihrem Benutzerkonto verknüpft.</li>
            <li>
              Filter, Verlauf, Voreinstellungen, Gildenmitgliedschaft, Sprache und Einstellungen
              werden nur in Ihrem Browser gespeichert.
            </li>
          </ul>
        </div>
        <div class="mb-4">
          <strong>Logdateien</strong><br />Unser Webserver protokolliert Anfragen, einschließlich
          Ihrer IP-Adresse, in Logdateien. Im Falle eines Problems können einige Daten gespeichert
          werden, um uns bei der Behebung zu helfen. Es werden in diesem Prozess keine privaten
          Daten gesammelt. Im Falle eines Sicherheitsvorfalls können alle verfügbaren Daten zur
          Sicherung von Beweisen gesammelt werden.
        </div>
      </div>
    </div>
  </div>
  <!-- ### French VERSION ### -->
  <div v-if="userStore.getLanguage === 'fr'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2>Mentions légales</h2>
        <div class="mb-4"><strong>Propriétaire du site</strong><br />RtgQuack</div>
        <div class="mb-4">
          <strong>Contact</strong><br />Email : rtgquack (at) paxtools (dot) info
        </div>
        <div class="mb-4">
          <strong>Note</strong><br />Tous les droits de propriété intellectuelle et les actifs liés
          à Pax Dei appartiennent à MAINFRAME INDUSTRIES. Ce site est réalisé par des fans et n'est
          pas affilié à Pax Dei ou à MAINFRAME.
        </div>
      </div>
      <div>
        <h2>Politique de confidentialité</h2>
        <div class="mb-4">
          En utilisant notre site web, vous acceptez cette politique de confidentialité.
        </div>
        <div class="mb-4">
          <strong>Collecte de données</strong><br />PaxmaP n'utilise pas de cookies de suivi et ne
          stocke ni ne suit d'informations personnelles.
        </div>
        <div class="mb-4">
          <strong>Minimisation des données</strong><br />Nous stockons le moins de données possible.
          <ul>
            <li>
              Si vous vous connectez, votre nom d'utilisateur est enregistré sur notre serveur.
            </li>
            <li>Les emplacements que vous ajoutez sont liés à votre compte utilisateur.</li>
            <li>
              Les filtres, l'historique, les préréglages, l'appartenance à une guilde, la langue et
              les paramètres ne sont stockés que dans votre navigateur.
            </li>
          </ul>
        </div>
        <div class="mb-4">
          <strong>Fichiers journaux</strong><br />Notre serveur web enregistre les requêtes, y
          compris votre adresse IP, dans des fichiers journaux. En cas de problème, certaines
          données peuvent être enregistrées pour nous aider à le résoudre. Aucune donnée privée
          n'est collectée dans ce processus. En cas d'incident de sécurité, toutes les données
          disponibles peuvent être collectées pour sécuriser les preuves.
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
