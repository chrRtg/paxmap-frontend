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

const pageTitle = 'PaxmaP - Help'
const pageDescription =
  'PaxmaP for Pax Dei. How to use the interactive map of Pax Dei. Find out how to navigate, filter, and share locations on PaxmaP.'
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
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
      <h1>PaxmaP - Help</h1>
      <p class="mb-3 text-lg">
        Explore the rich world of <strong>Pax Dei</strong> with PaxmaP – your essential interactive
        map. Discover minables, plants, animals, bridges, hidden backdoors, and other secrets across
        the regions of Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.
      </p>
</div>
    <hr class="my-6 border-t border-primary-600"></hr>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <article class="prose">
        <h2>first steps</h2>
        <ul>
          <li>
            <strong>User-Menu</strong>: Access the User-Menu in the top-right corner to find various
            options and settings.
          </li>
          <li>
            <strong>Server Selection</strong>: Server Selection: Choose your current Pax Dei server
            to access server-specific categories like "Points of Interest" or "Roleplay.".
          </li>
          <li>
            <strong>Login via Discord</strong>: Adding, editing, and deleting locations as well
            using the "me" or the "clan" filters are available only if you are logged in.
          </li>
          <li>
            <strong>have Fun</strong>: Navigate the maps and use the filters to discover the map of
            Pax Dei.
          </li>
        </ul>

        <h2>Map Navigation</h2>
        <ul>
          <li>
            <strong>Moving and Zooming</strong>: Hold the left mouse button to move the map, and use
            the mouse wheel to zoom in and out.
          </li>
          <li>
            <strong>Map Switcher</strong>: Located at the bottom left, this allows you to change
            maps.
          </li>
          <li>
            <strong>Full Screen Mode</strong>: Find the full-screen switch in the top left corner of
            the map.
          </li>
          <li><strong>Tooltips</strong>: All locations have tooltips with their item names.</li>
          <li>
            <strong>Marker Colors</strong>: Markers with a orange circle provide additional
            information in their tooltips. Markers with a green border were created by you.
          </li>

          <li><strong>Marker Details</strong>: Click on a location to view details.</li>
          <li>
            <strong>Sharing Locations</strong>: Use the "copy to clipboard" feature in the Marker
            Detail to copy a link of the location to your clipboard. Share this link with friends to
            share the location.
          </li>
        </ul>

        <h2>Filter and History</h2>
        <ul>
          <li>
            <strong>Map-Filter</strong>: Hide or show the map filter by clicking on the "PaxMap" in
            the title bar or the icon left to it.
          </li>
          <li>
            <strong>Categories</strong>: Click on categories to open or close the list item types
            inside.
          </li>
          <li>
            <strong>Visibility Toggle</strong>: Click the orange circles right to the Categories to
            toggle the visibility of items or item groups.
          </li>
          <li>
            <strong>Orange Border</strong>: Items shown on the map have an orange border around the
            item.
          </li>
          <li><strong>History</strong>: If you enable an item it gets added to the History.</li>
          <li>
            <strong>Filter Items</strong>: The little icons of map items getting larger if you hover
            over them.
          </li>
        </ul>
                <h2>Presets</h2>
        <ul>
          <li>
            <strong>Presets</strong>: Presets store your current filter settings. Common presets are
            "Gathering", "Exploration" or "Roleplay"
          </li>
          <li>
            <strong>Saving Presets</strong>: Press the "save" icon of a preset to save your current
            filter settings. Each time you press the save icon, the preset is updated with your
            current filter settings.
          </li>
          <li><strong>Activating Presets</strong>: Click on a preset name to activate it.</li>
          <li><strong>Renaming Presets</strong>: Click the pencil icon to rename it.</li>
          <li><strong>Deleting Presets</strong>: Click the trash can icon to delete it.</li>
        </ul>
      </article>
      <article class="prose">
        <h2>Share Locations</h2>
        <ul>
          <li>
            <strong>Why sharing locations?</strong>: "I'm in Merrie, two bridges north of the Petra Dei in Wyth, on the left bank of the river." <br>
            "the Dungeon entry is in the badlands south-west to Armanhac, behind the big rock formation at the tier3 Zebian castle.".<br>
            Sharing exact locations with friends is essential in Pax Dei - but not always easy. <strong>PaxmaP makes it easy to share locations</strong> by the numbers of a location.
          </li>
          <li><strong>Location numbers</strong>: Click on any location on the map to read the item number. Your friend can enter the number in the search box above the filters. </li>
          <li><strong>Sharing Locations</strong>: Use the "copy to clipboard" feature in the Marker Detail to copy a direct link of the location to your clipboard. Share this link for direct access to the location.</li>
        </ul>

        <h2>Roleplay</h2>
        <ul>
          <li>
            <strong>Visibility</strong>: After login you find visibility settings in the user-menu.
            Here you can select which location you can see on the map.
          </li>
          <li>
            <strong>Clan & Guild</strong>: To change visibility of clan or guild locations you need
            to login with discord and to select yor clan or guild.
          </li>
        </ul>

        <h2>Add, Edit or Delete Location</h2>
        <ul>
          <li>
            <strong>Edit Permission</strong>: To add, edit or delete locations you need to be logged
            in. You can only edit markers you created yourself, unless you are a dedicated location
            editor.
          </li>
          <li>
            <strong>Adding New Locations</strong>: Click the "+" icon right to a category to add a
            new location for that item on the map. On the map a marker appears which you can drag to
            the desired position. Next to the marker, a form opens where you can add additional
            information. By pressing "Save" the location is added to the map.
          </li>
          <li>
            <strong>Editing Locations</strong>: Double-click on a location to enter edit mode. You
            can change its position, edit its description, or delete it.
          </li>
          <li>
            <strong>your Locations</strong>: Locations you created have a light orange background.
          </li>
        </ul>

        <h2>Data Privacy</h2>
        <ul>
          <li>
            <strong>Data Minimization</strong>: PaxmaP stores as little data as possible on its
            server.
          </li>
          <li><strong>Login Data</strong>: If you log in, we store your username on our server.</li>
          <li>
            <strong>Marker Data</strong>: If you add locations, they are linked to your user record.
          </li>
          <li>
            <strong>Stored only in your local browser storage</strong>: Filters, History, Presets,
            Guild Membership, Language and Settings are stored locally in your browser.
          </li>
        </ul>
      </article>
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
