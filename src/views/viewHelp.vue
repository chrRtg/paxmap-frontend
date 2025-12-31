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

const pageTitle = t('pages.help.title')
const pageDescription =
  t('pages.help.desc')
useHead({
  title: pageTitle,
  htmlAttrs: {
    lang: userStore.getLanguage, // <html lang="en"> (or whatever value is in lang)
  },
  link: [
    {
      rel: 'canonical',
      href: `https://map.paxtools.info/${userStore.getLanguage}/help`,
    },
    {
      rel: 'alternate',
      hreflang: 'en-US',
      href: 'https://map.paxtools.info/en/help',
    },
    {
      rel: 'alternate',
      hreflang: 'de',
      href: 'https://map.paxtools.info/de/help',
    },
    {
      rel: 'alternate',
      hreflang: 'fr',
      href: 'https://map.paxtools.info/fr/help',
    },
    {
      rel: 'alternate',
      hreflang: 'es',
      href: 'https://map.paxtools.info/es/help',
    },
    {
      rel: 'alternate',
      hreflang: 'pl',
      href: 'https://map.paxtools.info/pl/help',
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
  <!-- ## English Language -->
  <div v-if="userStore.getLanguage === 'en'" class="overflow-auto p-5">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <h2>PaxmaP - Help</h2>
      <p class="mb-3 text-lg">
        Explore the rich world of <strong>Pax Dei</strong> with PaxmaP – your essential interactive
        map. Discover minables, plants, animals, bridges, hidden backdoors, and other secrets across
        the regions of Merrie, Kerys, Inis Gallia, Lyonesse, and Ancien.
      </p>
    </div>
    <hr class="my-6 border-t border-primary-600"></hr>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <article class="prose">
        <h3>first steps</h3>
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

        <h3>Map Navigation</h3>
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

        <h3>Filter and History</h3>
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
                <h3>Presets</h3>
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
        <h3>Share Locations</h3>
        <ul>
          <li>
            <strong>Why sharing locations?</strong>: "I'm in Merrie, two bridges north of the Petra Dei in Wyth, on the left bank of the river." <br>
            "the Dungeon entry is in the badlands south-west to Armanhac, behind the big rock formation at the tier3 Zebian castle.".<br>
            Sharing exact locations with friends is essential in Pax Dei - but not always easy. <strong>PaxmaP makes it easy to share locations</strong> by the numbers of a location.
          </li>
          <li><strong>Location numbers</strong>: Click on any location on the map to read the item number. Your friend can enter the number in the search box above the filters. </li>
          <li><strong>Sharing Locations</strong>: Use the "copy to clipboard" feature in the Marker Detail to copy a direct link of the location to your clipboard. Share this link for direct access to the location.</li>
        </ul>

        <h3>Images</h3>
        <ul>
          <li><strong>View Images</strong>: Click on "Show more Images" in the marker details to view all images of a location in a gallery.</li>
        </ul>
        <ul>
          <li><strong>Add Images</strong>: You can add up to 4 images to locations to better describe or illustrate them. You need to be logged in to do this.</li>
        </ul>
        <ul>
          <li><strong>Replace Images</strong>: As soon as you upload a new image for a location, your oldest image will be replaced.</li>
        </ul>
        <ul>
          <li><strong>Image Sources</strong>: You can upload images from your computer, drag & drop them into the upload area, or simply paste them with Ctrl+V from the clipboard.</li>
        </ul>
        <ul>
          <li><strong>Edit Images</strong>: Images are automatically cropped. With the blue button on your images, you can define different crop areas before uploading.</li>
        </ul>
        <ul>
          <li><strong>Image Order</strong>: The most recently uploaded image by anyone is always shown first in the marker details.</li>
        </ul>

        <h3>Roleplay</h3>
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

        <h3>Add, Edit or Delete Location</h3>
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
            <strong>Adding New Locations - Shortcuts</strong>: You can also add a new location by holding the Alt-Key and clicking on the
            desired position on the map. The new location will be created using the topmost entry from your history.
            To save the new location, instead of pressing the "save" button, you can simply press "Alt + S" to save the new location.
          </li>
          <li>
            <strong>Editing Locations</strong>: Double-click on a location to enter edit mode. You
            can change its position, edit its description, or delete it.
          </li>
          <li>
            <strong>your Locations</strong>: Locations you created have a light orange background.
          </li>
        </ul>

        <h3>Data Privacy</h3>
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

  <!-- German Language -->
<div v-if="userStore.getLanguage === 'de'" class="overflow-auto p-5">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <h2>PaxmaP - Hilfe</h2>
    <p class="mb-3 text-lg">
      Erkunde die vielfältige Welt von <strong>Pax Dei</strong> mit PaxmaP – deiner interaktiven Karte. Entdecke Ressourcen, Pflanzen, Tiere, Brücken, versteckte Zugänge und andere Geheimnisse in den Regionen Merrie, Kerys, Inis Gallia, Lyonesse und Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h3>Erste Schritte</h3>
      <ul>
        <li>
          <strong>Benutzermenü</strong>: Öffne das Benutzermenü oben rechts, um verschiedene Optionen und Einstellungen zu finden.
        </li>
        <li>
          <strong>Server-Auswahl</strong>: Wähle deinen aktuellen Pax Dei Server, um spezifische Kategorien wie „Points of Interest“ oder „Rollenspiel“ zu sehen.
        </li>
        <li>
          <strong>Login via Discord</strong>: Das Hinzufügen, Bearbeiten und Löschen von Orten sowie die Nutzung der „me“- oder „clan“-Filter ist nur nach dem Login möglich.
        </li>
        <li>
          <strong>Viel Spaß</strong>: Navigiere die Karte und nutze die Filter, um die Welt von Pax Dei zu entdecken.
        </li>
      </ul>

      <h3>Karten-Navigation</h3>
      <ul>
        <li>
          <strong>Bewegen und Zoomen</strong>: Halte die linke Maustaste gedrückt, um die Karte zu verschieben, und nutze das Mausrad zum Zoomen.
        </li>
        <li>
          <strong>Kartenumschalter</strong>: Unten links kannst du zwischen Karten wechseln.
        </li>
        <li>
          <strong>Vollbildmodus</strong>: Den Vollbild-Schalter findest du oben links an der Karte.
        </li>
        <li><strong>Tooltips</strong>: Alle Orte haben Tooltips mit ihren Namen.</li>
        <li>
          <strong>Marker-Farben</strong>: Marker mit einem orangenen Kreis bieten zusätzliche Informationen im Tooltip. Marker mit grünem Rand wurden von dir erstellt.
        </li>
        <li><strong>Marker-Details</strong>: Klicke auf einen Ort, um Details zu sehen.</li>
        <li>
          <strong>Orte teilen</strong>: Nutze die „In Zwischenablage kopieren“-Funktion in den Marker-Details, um einen Link zum Ort zu kopieren und mit Freunden zu teilen.
        </li>
      </ul>

      <h3>Filter und Verlauf</h3>
      <ul>
        <li>
          <strong>Karten-Filter</strong>: Blende den Kartenfilter über „PaxMap“ in der Titelleiste oder das Icon links davon ein oder aus.
        </li>
        <li>
          <strong>Kategorien</strong>: Klicke auf Kategorien, um die Liste der enthaltenen Typen zu öffnen oder zu schließen.
        </li>
        <li>
          <strong>Sichtbarkeit umschalten</strong>: Klicke auf die orangenen Kreise rechts neben den Kategorien, um die Sichtbarkeit von Elementen oder Gruppen zu steuern.
        </li>
        <li>
          <strong>Orangener Rand</strong>: Elemente auf der Karte haben einen orangenen Rand.
        </li>
        <li><strong>Verlauf</strong>: Aktivierte Elemente werden zum Verlauf hinzugefügt.</li>
        <li>
          <strong>Elemente filtern</strong>: Die kleinen Icons der Kartenelemente werden größer, wenn du mit der Maus darüber fährst.
        </li>
      </ul>
      <h3>Presets</h3>
      <ul>
        <li>
          <strong>Presets</strong>: Presets speichern deine aktuellen Filtereinstellungen. Häufige Presets sind „Sammeln“, „Erkundung“ oder „Rollenspiel“.
        </li>
        <li>
          <strong>Presets speichern</strong>: Klicke auf das „Speichern“-Icon eines Presets, um deine aktuellen Filtereinstellungen zu speichern. Jedes Mal, wenn du das Icon anklickst, wird das Preset aktualisiert.
        </li>
        <li><strong>Presets aktivieren</strong>: Klicke auf den Namen eines Presets, um es zu aktivieren.</li>
        <li><strong>Presets umbenennen</strong>: Klicke auf das Stift-Icon, um das Preset umzubenennen.</li>
        <li><strong>Presets löschen</strong>: Klicke auf das Mülleimer-Icon, um das Preset zu löschen.</li>
      </ul>
    </article>
    <article class="prose">
      <h3>Orte teilen</h3>
      <ul>
        <li>
          <strong>Warum Orte teilen?</strong>: „Ich bin in Merrie, zwei Brücken nördlich von Petra Dei in Wyth, am linken Flussufer.“ <br>
          „Der Dungeon-Eingang ist in den Badlands südwestlich von Armanhac, hinter der großen Felsformation beim Tier-3-Zebian-Schloss.“<br>
          Genaue Orte mit Freunden zu teilen ist in Pax Dei wichtig – aber nicht immer einfach. <strong>PaxmaP erleichtert das Teilen von Orten</strong> durch die Nummern jedes Ortes.
        </li>
        <li><strong>Ortsnummern</strong>: Klicke auf einen Ort auf der Karte, um die Nummer zu lesen. Dein Freund kann diese Nummer in das Suchfeld über den Filtern eingeben.</li>
        <li><strong>Orte teilen</strong>: Nutze die „In Zwischenablage kopieren“-Funktion in den Marker-Details, um einen direkten Link zu kopieren und zu teilen.</li>
      </ul>

      <h3>Bilder</h3>
      <ul>
        <li><strong>Bilder ansehen</strong>: Klicke in den Marker-Details auf „Mehr Bilder anzeigen“, um alle Bilder eines Ortes in einer Galerie anzusehen.</li>
      </ul>
      <ul>
        <li><strong>Bilder hinzufügen</strong>: Du kannst bis zu 4 Bilder zu Orten hinzufügen, um sie besser zu beschreiben oder zu illustrieren. Dazu musst du eingeloggt sein.</li>
      </ul>
      <ul>
        <li><strong>Bilder ersetzen</strong>: Sobald du für einen Ort ein neues Bild hochlädst, wird das älteste deiner Bild ersetzt.</li>
      </ul>
      <ul>
        <li><strong>Bildquellen</strong>: Du kannst Bilder von deinem Computer hochladen, per Drag & Drop in den Upload ziehen oder einfach mit STRG-V aus der Zwischenablage einfügen.</li>
      </ul>
      <ul>
        <li><strong>Bilder bearbeiten</strong>: Bilder werden automatisch zugeschnitten. Mit dem blauen Button auf euren Bildern könnt ihr vor dem Hochladen andere Auschnitte bestimmen.</li>
      </ul>
      <ul>
        <li><strong>Reihenfolge der Bilder</strong>: Immer das von irgend jemand zuletzt hochgeladene Bild wird im Marker Detail zuerst angezeigt.</li>
      </ul>

      <h3>Rollenspiel</h3>
      <ul>
        <li>
          <strong>Sichtbarkeit</strong>: Nach dem Login findest du Sichtbarkeitseinstellungen im Benutzermenü. Hier kannst du auswählen, welche Orte du auf der Karte sehen möchtest.
        </li>
        <li>
          <strong>Clan & Gilde</strong>: Um die Sichtbarkeit von Clan- oder Gildenorten zu ändern, musst du dich mit Discord anmelden und deinen Clan oder deine Gilde auswählen.
        </li>
      </ul>

      <h3>Ort hinzufügen, bearbeiten oder löschen</h3>
      <ul>
        <li>
          <strong>Bearbeitungsrechte</strong>: Um Orte zu bearbeiten, hinzuzufügen oder zu löschen, musst du eingeloggt sein. Du kannst nur Marker bearbeiten, die du selbst erstellt hast, außer du bist ein dedizierter Editor.
        </li>
        <li>
          <strong>Neue Orte hinzufügen</strong>: Klicke auf das „+“-Icon rechts neben einer Kategorie, um einen neuen Ort auf der Karte hinzuzufügen. Ein Marker erscheint auf der Karte, den du an die gewünschte Position ziehen kannst. Neben dem Marker öffnet sich ein Formular, in das du weitere Informationen eintragen kannst. Mit „Speichern“ wird der Ort hinzugefügt.
        </li>
        <li>
          <strong>Orte bearbeiten</strong>: Doppelklicke auf einen Ort, um den Bearbeitungsmodus zu starten. Du kannst die Position ändern, die Beschreibung bearbeiten oder den Ort löschen.
        </li>
            <li>
            <strong>Neue Orte hinzufügen – Shortcuts</strong>: Du kannst auch einen neuen Ort hinzufügen, indem du die Alt-Taste gedrückt hältst und auf die gewünschte Position auf der Karte klickst. Der neue Ort wird mit dem obersten Eintrag aus deinem Verlauf erstellt.
            Um den neuen Ort zu speichern, kannst du statt auf „Speichern“ einfach „Alt + S“ drücken.
            </li>
                <li>
          <strong>Deine Orte</strong>: Orte, die du erstellt hast, haben einen hellorangenen Hintergrund.
        </li>
      </ul>

      <h3>Datenschutz</h3>
      <ul>
        <li>
          <strong>Datenminimierung</strong>: PaxmaP speichert so wenig Daten wie möglich auf dem Server.
        </li>
        <li><strong>Login-Daten</strong>: Wenn du dich einloggst, speichern wir deinen Nutzernamen auf unserem Server.</li>
        <li>
          <strong>Marker-Daten</strong>: Wenn du Orte hinzufügst, werden diese mit deinem Benutzerkonto verknüpft.
        </li>
        <li>
          <strong>Nur lokal im Browser gespeichert</strong>: Filter, Verlauf, Presets, Gildenmitgliedschaft, Sprache und Einstellungen werden nur lokal in deinem Browser gespeichert.
        </li>
      </ul>
    </article>
  </div>
</div>
   <!--
  # Next Language
   -->
<div v-if="userStore.getLanguage === 'fr'" class="overflow-auto p-5">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <h2>PaxmaP - Aide</h2>
    <p class="mb-3 text-lg">
      Explorez le monde riche de <strong>Pax Dei</strong> avec PaxmaP – votre carte interactive essentielle. Découvrez les minerais, plantes, animaux, ponts, passages secrets et autres mystères dans les régions de Merrie, Kerys, Inis Gallia, Lyonesse et Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h3>Premiers pas</h3>
      <ul>
        <li>
          <strong>Menu utilisateur</strong> : Accédez au menu utilisateur dans le coin supérieur droit pour trouver différentes options et paramètres.
        </li>
        <li>
          <strong>Sélection du serveur</strong> : Choisissez votre serveur Pax Dei actuel pour accéder à des catégories spécifiques au serveur comme "Points d'intérêt" ou "Roleplay".
        </li>
        <li>
          <strong>Connexion via Discord</strong> : L'ajout, la modification et la suppression de lieux ainsi que l'utilisation des filtres "me" ou "clan" ne sont disponibles que si vous êtes connecté.
        </li>
        <li>
          <strong>Amusez-vous</strong> : Naviguez sur la carte et utilisez les filtres pour découvrir la carte de Pax Dei.
        </li>
      </ul>

      <h3>Navigation sur la carte</h3>
      <ul>
        <li>
          <strong>Déplacement et zoom</strong> : Maintenez le bouton gauche de la souris enfoncé pour déplacer la carte, et utilisez la molette pour zoomer ou dézoomer.
        </li>
        <li>
          <strong>Changeur de carte</strong> : Situé en bas à gauche, il vous permet de changer de carte.
        </li>
        <li>
          <strong>Mode plein écran</strong> : Trouvez le bouton plein écran dans le coin supérieur gauche de la carte.
        </li>
        <li><strong>Infobulles</strong> : Tous les emplacements ont une infobulle affichant le nom de l’objet.</li>
        <li>
          <strong>Couleurs des marqueurs</strong> : Les marqueurs avec un cercle orange offrent des informations supplémentaires dans leur infobulle. Les marqueurs avec une bordure verte ont été créés par vous.
        </li>
        <li><strong>Détails du marqueur</strong> : Cliquez sur un emplacement pour afficher les détails.</li>
        <li>
          <strong>Partager des emplacements</strong> : Utilisez la fonction "copier dans le presse-papiers" dans les détails du marqueur pour copier le lien de l'emplacement et le partager avec vos amis.
        </li>
      </ul>

      <h3>Filtre et historique</h3>
      <ul>
        <li>
          <strong>Filtre de carte</strong> : Affichez ou masquez le filtre de carte en cliquant sur "PaxMap" dans la barre de titre ou sur l’icône à sa gauche.
        </li>
        <li>
          <strong>Catégories</strong> : Cliquez sur les catégories pour ouvrir ou fermer la liste des types d’éléments.
        </li>
        <li>
          <strong>Bascule de visibilité</strong> : Cliquez sur les cercles orange à droite des catégories pour changer la visibilité des éléments ou groupes d’éléments.
        </li>
        <li>
          <strong>Bordure orange</strong> : Les éléments affichés sur la carte ont une bordure orange.
        </li>
        <li><strong>Historique</strong> : Si vous activez un élément, il est ajouté à l’historique.</li>
        <li>
          <strong>Filtrer les éléments</strong> : Les petites icônes des éléments de la carte deviennent plus grandes lorsque vous les survolez.
        </li>
      </ul>
      <h3>Présélections</h3>
      <ul>
        <li>
          <strong>Présélections</strong> : Les présélections enregistrent vos paramètres de filtre actuels. Les présélections courantes sont "Récolte", "Exploration" ou "Roleplay".
        </li>
        <li>
          <strong>Enregistrement des présélections</strong> : Appuyez sur l’icône "enregistrer" d’une présélection pour sauvegarder vos paramètres de filtre actuels. Chaque fois que vous appuyez sur cette icône, la présélection est mise à jour.
        </li>
        <li><strong>Activation des présélections</strong> : Cliquez sur le nom d’une présélection pour l’activer.</li>
        <li><strong>Renommer les présélections</strong> : Cliquez sur l’icône crayon pour renommer.</li>
        <li><strong>Supprimer les présélections</strong> : Cliquez sur l’icône poubelle pour supprimer.</li>
      </ul>
    </article>
    <article class="prose">
      <h3>Partager des emplacements</h3>
      <ul>
        <li>
          <strong>Pourquoi partager des emplacements ?</strong> : "Je suis à Merrie, deux ponts au nord de Petra Dei à Wyth, sur la rive gauche du fleuve." <br>
          "L'entrée du donjon est dans les badlands au sud-ouest d'Armanhac, derrière la grande formation rocheuse du château Zebian tier3."<br>
          Partager des emplacements exacts avec des amis est essentiel dans Pax Dei – mais pas toujours facile. <strong>PaxmaP facilite le partage d'emplacements</strong> grâce aux numéros de chaque emplacement.
        </li>
        <li><strong>Numéros d’emplacement</strong> : Cliquez sur n’importe quel emplacement sur la carte pour lire son numéro. Votre ami peut entrer ce numéro dans la boîte de recherche au-dessus des filtres.</li>
        <li><strong>Partager des emplacements</strong> : Utilisez la fonction "copier dans le presse-papiers" dans les détails du marqueur pour copier un lien direct vers l’emplacement et le partager.</li>
      </ul>
      <h3>Images</h3>
      <ul>
        <li><strong>Voir les images</strong> : Clique sur « Afficher plus d'images » dans les détails du marqueur pour voir toutes les images d'un lieu dans une galerie.</li>
      </ul>
      <ul>
        <li><strong>Ajouter des images</strong> : Tu peux ajouter jusqu'à 4 images aux lieux pour mieux les décrire ou les illustrer. Tu dois être connecté pour cela.</li>
      </ul>
      <ul>
        <li><strong>Remplacer les images</strong> : Dès que tu télécharges une nouvelle image pour un lieu, ton image la plus ancienne sera remplacée.</li>
      </ul>
      <ul>
        <li><strong>Sources d'images</strong> : Tu peux télécharger des images depuis ton ordinateur, les glisser-déposer dans la zone de téléchargement ou simplement les coller avec Ctrl+V depuis le presse-papiers.</li>
      </ul>
      <ul>
        <li><strong>Modifier les images</strong> : Les images sont automatiquement recadrées. Avec le bouton bleu sur tes images, tu peux définir différents recadrages avant le téléchargement.</li>
      </ul>
      <ul>
        <li><strong>Ordre des images</strong> : L'image téléchargée en dernier par quelqu'un est toujours affichée en premier dans les détails du marqueur.</li>
      </ul>
      <h3>Roleplay</h3>
      <ul>
        <li>
          <strong>Visibilité</strong> : Après connexion, vous trouverez les paramètres de visibilité dans le menu utilisateur. Vous pouvez choisir quels emplacements voir sur la carte.
        </li>
        <li>
          <strong>Clan & Guilde</strong> : Pour changer la visibilité des emplacements du clan ou de la guilde, connectez-vous avec Discord et sélectionnez votre clan ou guilde.
        </li>
      </ul>

      <h3>Ajouter, modifier ou supprimer un emplacement</h3>
      <ul>
        <li>
          <strong>Permission d’édition</strong> : Pour ajouter, modifier ou supprimer des emplacements, vous devez être connecté. Vous ne pouvez modifier que les marqueurs que vous avez créés, sauf si vous êtes éditeur dédié.
        </li>
        <li>
          <strong>Ajouter de nouveaux emplacements</strong> : Cliquez sur l’icône "+" à droite d’une catégorie pour ajouter un nouvel emplacement pour cet élément sur la carte. Un marqueur apparaît sur la carte que vous pouvez déplacer à la position désirée. À côté du marqueur, un formulaire s’ouvre pour ajouter des informations supplémentaires. En appuyant sur "Enregistrer", l’emplacement est ajouté à la carte.
        </li>
        <li>
          <strong>Ajouter de nouveaux emplacements – Raccourcis</strong> : Vous pouvez également ajouter un nouvel emplacement en maintenant la touche Alt enfoncée et en cliquant sur la position souhaitée sur la carte. Le nouvel emplacement sera créé en utilisant l’entrée la plus récente de votre historique.
          Pour enregistrer le nouvel emplacement, au lieu d’appuyer sur le bouton "Enregistrer", vous pouvez simplement appuyer sur "Alt + S".
        </li>
        <li>
          <strong>Modifier les emplacements</strong> : Double-cliquez sur un emplacement pour entrer en mode édition. Vous pouvez changer sa position, modifier sa description ou le supprimer.
        </li>
        <li>
          <strong>Vos emplacements</strong> : Les emplacements que vous avez créés ont un fond orange clair.
        </li>
      </ul>

      <h3>Confidentialité des données</h3>
      <ul>
        <li>
          <strong>Minimisation des données</strong> : PaxmaP stocke le moins de données possible sur son serveur.
        </li>
        <li><strong>Données de connexion</strong> : Si vous vous connectez, nous stockons votre nom d’utilisateur sur notre serveur.</li>
        <li>
          <strong>Données des marqueurs</strong> : Si vous ajoutez des emplacements, ils sont liés à votre compte utilisateur.
        </li>
        <li>
          <strong>Stocké uniquement dans le navigateur local</strong> : Filtres, historique, présélections, appartenance à une guilde, langue et paramètres sont enregistrés uniquement dans votre navigateur.
        </li>
      </ul>
    </article>
  </div>
</div>

<!-- Spanish Language -->
<div v-if="userStore.getLanguage === 'es'" class="overflow-auto p-5">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <h2>PaxmaP - Ayuda</h2>
    <p class="mb-3 text-lg">
      Explora el diverso mundo de <strong>Pax Dei</strong> con PaxmaP – tu mapa interactivo. Descubre recursos, plantas, animales, puentes, accesos ocultos y otros secretos en las regiones de Merrie, Kerys, Inis Gallia, Lyonesse y Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h3>Primeros pasos</h3>
      <ul>
        <li>
          <strong>Menú de usuario</strong>: Abre el menú de usuario en la esquina superior derecha para encontrar varias opciones y configuraciones.
        </li>
        <li>
          <strong>Selección de servidor</strong>: Elige tu servidor actual de Pax Dei para ver categorías específicas como "Puntos de interés" o "Juego de rol".
        </li>
        <li>
          <strong>Login con Discord</strong>: Para añadir, editar y eliminar lugares, así como usar los filtros "yo" o "clan", necesitas iniciar sesión.
        </li>
        <li>
          <strong>¡Diviértete!</strong>: Navega por el mapa y usa los filtros para descubrir el mundo de Pax Dei.
        </li>
      </ul>

      <h3>Navegación del mapa</h3>
      <ul>
        <li>
          <strong>Mover y hacer zoom</strong>: Mantén presionado el botón izquierdo del ratón para mover el mapa y usa la rueda del ratón para hacer zoom.
        </li>
        <li>
          <strong>Cambiar de mapa</strong>: En la esquina inferior izquierda puedes cambiar entre mapas.
        </li>
        <li>
          <strong>Modo pantalla completa</strong>: Encontrarás el botón de pantalla completa en la esquina superior izquierda del mapa.
        </li>
        <li><strong>Tooltips</strong>: Todos los lugares tienen tooltips con sus nombres.</li>
        <li>
          <strong>Colores de marcadores</strong>: Los marcadores con un círculo naranja ofrecen información adicional en el tooltip. Los marcadores con borde verde fueron creados por ti.
        </li>
        <li><strong>Detalles del marcador</strong>: Haz clic en un lugar para ver sus detalles.</li>
        <li>
          <strong>Compartir lugares</strong>: Usa la función "Copiar al portapapeles" en los detalles del marcador para copiar un enlace del lugar y compartirlo con tus amigos.
        </li>
      </ul>

      <h3>Filtros e historial</h3>
      <ul>
        <li>
          <strong>Filtro del mapa</strong>: Muestra u oculta el filtro del mapa haciendo clic en "PaxMap" en la barra de título o en el ícono a su izquierda.
        </li>
        <li>
          <strong>Categorías</strong>: Haz clic en las categorías para abrir o cerrar la lista de tipos incluidos.
        </li>
        <li>
          <strong>Alternar visibilidad</strong>: Haz clic en los círculos naranjas a la derecha de las categorías para controlar la visibilidad de elementos o grupos.
        </li>
        <li>
          <strong>Borde naranja</strong>: Los elementos en el mapa tienen un borde naranja.
        </li>
        <li><strong>Historial</strong>: Los elementos activados se añaden al historial.</li>
        <li>
          <strong>Filtrar elementos</strong>: Los pequeños íconos de los elementos del mapa se agrandan cuando pasas el ratón por encima.
        </li>
      </ul>
      <h3>Ajustes predefinidos</h3>
      <ul>
        <li>
          <strong>Presets</strong>: Los ajustes predefinidos guardan tu configuración actual de filtros. Presets frecuentes son "Recolección", "Exploración" o "Juego de rol".
        </li>
        <li>
          <strong>Guardar presets</strong>: Haz clic en el ícono "Guardar" de un preset para guardar tu configuración actual de filtros. Cada vez que hagas clic en el ícono, se actualizará el preset.
        </li>
        <li><strong>Activar presets</strong>: Haz clic en el nombre de un preset para activarlo.</li>
        <li><strong>Renombrar presets</strong>: Haz clic en el ícono del lápiz para renombrar el preset.</li>
        <li><strong>Eliminar presets</strong>: Haz clic en el ícono de la papelera para eliminar el preset.</li>
      </ul>
    </article>
    <article class="prose">
      <h3>Compartir lugares</h3>
      <ul>
        <li>
          <strong>¿Por qué compartir lugares?</strong>: "Estoy en Merrie, dos puentes al norte de Petra Dei en Wyth, en la orilla izquierda del río." <br>
          "La entrada de la mazmorra está en los Badlands al suroeste de Armanhac, detrás de la gran formación rocosa junto al castillo Zebian de nivel 3."<br>
          Compartir ubicaciones exactas con amigos es importante en Pax Dei, pero no siempre es fácil. <strong>PaxmaP facilita compartir lugares</strong> mediante los números de cada ubicación.
        </li>
        <li><strong>Números de ubicación</strong>: Haz clic en un lugar del mapa para leer el número. Tu amigo puede introducir este número en el campo de búsqueda sobre los filtros.</li>
        <li><strong>Compartir lugares</strong>: Usa la función "Copiar al portapapeles" en los detalles del marcador para copiar y compartir un enlace directo.</li>
      </ul>

      <h3>Imágenes</h3>
      <ul>
        <li><strong>Ver imágenes</strong>: Haz clic en "Mostrar más imágenes" en los detalles del marcador para ver todas las imágenes de un lugar en una galería.</li>
      </ul>
      <ul>
        <li><strong>Añadir imágenes</strong>: Puedes añadir hasta 4 imágenes a los lugares para describirlos o ilustrarlos mejor. Necesitas estar conectado para hacer esto.</li>
      </ul>
      <ul>
        <li><strong>Reemplazar imágenes</strong>: Tan pronto como subas una nueva imagen para un lugar, tu imagen más antigua será reemplazada.</li>
      </ul>
      <ul>
        <li><strong>Fuentes de imágenes</strong>: Puedes subir imágenes desde tu ordenador, arrastrarlas y soltarlas en el área de carga o simplemente pegarlas con Ctrl+V desde el portapapeles.</li>
      </ul>
      <ul>
        <li><strong>Editar imágenes</strong>: Las imágenes se recortan automáticamente. Con el botón azul en tus imágenes, puedes definir diferentes áreas de recorte antes de subirlas.</li>
      </ul>
      <ul>
        <li><strong>Orden de las imágenes</strong>: La imagen subida más recientemente por cualquier persona siempre se muestra primero en los detalles del marcador.</li>
      </ul>

      <h3>Juego de rol</h3>
      <ul>
        <li>
          <strong>Visibilidad</strong>: Después de iniciar sesión, encontrarás configuraciones de visibilidad en el menú de usuario. Aquí puedes elegir qué lugares quieres ver en el mapa.
        </li>
        <li>
          <strong>Clan y gremio</strong>: Para cambiar la visibilidad de lugares de clan o gremio, debes iniciar sesión con Discord y seleccionar tu clan o gremio.
        </li>
      </ul>

      <h3>Añadir, editar o eliminar lugares</h3>
      <ul>
        <li>
          <strong>Permisos de edición</strong>: Para editar, añadir o eliminar lugares, debes estar conectado. Solo puedes editar marcadores que hayas creado tú mismo, a menos que seas un editor dedicado.
        </li>
        <li>
          <strong>Añadir nuevos lugares</strong>: Haz clic en el ícono "+" a la derecha de una categoría para añadir un nuevo lugar en el mapa. Aparecerá un marcador en el mapa que puedes arrastrar a la posición deseada. Junto al marcador se abrirá un formulario donde puedes introducir más información. Haciendo clic en "Guardar" se añadirá el lugar.
        </li>
        <li>
          <strong>Añadir nuevos lugares – Atajos</strong>: También puedes añadir un nuevo lugar manteniendo presionada la tecla Alt y haciendo clic en la posición deseada en el mapa. El nuevo lugar se creará usando la entrada más reciente de tu historial.
          Para guardar el nuevo lugar, en vez de hacer clic en el botón "Guardar", simplemente puedes presionar "Alt + S" para guardarlo rápidamente.
        </li>
        <li>
          <strong>Editar lugares</strong>: Haz doble clic en un lugar para iniciar el modo de edición. Puedes cambiar la posición, editar la descripción o eliminar el lugar.
        </li>
        <li>
          <strong>Tus lugares</strong>: Los lugares que has creado tienen un fondo naranja claro.
        </li>
      </ul>

      <h3>Privacidad</h3>
      <ul>
        <li>
          <strong>Minimización de datos</strong>: PaxmaP almacena la menor cantidad de datos posible en el servidor.
        </li>
        <li><strong>Datos de inicio de sesión</strong>: Si inicias sesión, guardamos tu nombre de usuario en nuestro servidor.</li>
        <li>
          <strong>Datos de marcadores</strong>: Si añades lugares, estos se vinculan a tu cuenta de usuario.
        </li>
        <li>
          <strong>Solo guardado localmente en el navegador</strong>: Los filtros, historial, presets, membresía de gremio, idioma y configuraciones se guardan solo localmente en tu navegador.
        </li>
      </ul>
    </article>
  </div>
</div>

<!-- Polish Language -->
<div v-if="userStore.getLanguage === 'pl'" class="overflow-auto p-5">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <h2>PaxmaP - Pomoc</h2>
    <p class="mb-3 text-lg">
      Odkrywaj różnorodny świat <strong>Pax Dei</strong> z PaxmaP – twoją interaktywną mapą. Znajdź zasoby, rośliny, zwierzęta, mosty, ukryte przejścia i inne sekrety w regionach Merrie, Kerys, Inis Gallia, Lyonesse i Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h3>Pierwsze kroki</h3>
      <ul>
        <li>
          <strong>Menu użytkownika</strong>: Otwórz menu użytkownika w prawym górnym rogu, aby znaleźć różne opcje i ustawienia.
        </li>
        <li>
          <strong>Wybór serwera</strong>: Wybierz swój aktualny serwer Pax Dei, aby zobaczyć specyficzne kategorie jak „Punkty zainteresowania" lub „Gra fabularna".
        </li>
        <li>
          <strong>Logowanie przez Discord</strong>: Aby dodawać, edytować i usuwać miejsca oraz korzystać z filtrów „ja" lub „klan", musisz się zalogować.
        </li>
        <li>
          <strong>Baw się dobrze</strong>: Poruszaj się po mapie i używaj filtrów, aby odkrywać świat Pax Dei.
        </li>
      </ul>

      <h3>Nawigacja po mapie</h3>
      <ul>
        <li>
          <strong>Przesuwanie i zoom</strong>: Przytrzymaj lewy przycisk myszy, aby przesuwać mapę, i użyj kółka myszy do zmiany powiększenia.
        </li>
        <li>
          <strong>Przełącznik map</strong>: W lewym dolnym rogu możesz przełączać się między mapami.
        </li>
        <li>
          <strong>Tryb pełnoekranowy</strong>: Przycisk pełnego ekranu znajdziesz w lewym górnym rogu mapy.
        </li>
        <li><strong>Podpowiedzi</strong>: Wszystkie miejsca mają podpowiedzi z ich nazwami.</li>
        <li>
          <strong>Kolory znaczników</strong>: Znaczniki z pomarańczowym kółkiem oferują dodatkowe informacje w podpowiedzi. Znaczniki z zielonym obramowaniem zostały utworzone przez ciebie.
        </li>
        <li><strong>Szczegóły znacznika</strong>: Kliknij na miejsce, aby zobaczyć szczegóły.</li>
        <li>
          <strong>Udostępnianie miejsc</strong>: Użyj funkcji „Kopiuj do schowka" w szczegółach znacznika, aby skopiować link do miejsca i podzielić się nim ze znajomymi.
        </li>
      </ul>

      <h3>Filtry i historia</h3>
      <ul>
        <li>
          <strong>Filtr mapy</strong>: Pokaż lub ukryj filtr mapy klikając „PaxMap" na pasku tytułowym lub ikonę po lewej stronie.
        </li>
        <li>
          <strong>Kategorie</strong>: Kliknij na kategorie, aby otworzyć lub zamknąć listę zawartych typów.
        </li>
        <li>
          <strong>Przełączanie widoczności</strong>: Kliknij na pomarańczowe kółka po prawej stronie kategorii, aby kontrolować widoczność elementów lub grup.
        </li>
        <li>
          <strong>Pomarańczowe obramowanie</strong>: Elementy na mapie mają pomarańczowe obramowanie.
        </li>
        <li><strong>Historia</strong>: Aktywowane elementy są dodawane do historii.</li>
        <li>
          <strong>Filtrowanie elementów</strong>: Małe ikony elementów mapy powiększają się, gdy najeżdżasz na nie myszką.
        </li>
      </ul>
      <h3>Ustawienia wstępne</h3>
      <ul>
        <li>
          <strong>Presety</strong>: Ustawienia wstępne zapisują twoją aktualną konfigurację filtrów. Częste presety to „Zbieranie", „Eksploracja" lub „Gra fabularna".
        </li>
        <li>
          <strong>Zapisywanie presetów</strong>: Kliknij ikonę „Zapisz" przy presecie, aby zapisać aktualną konfigurację filtrów. Za każdym razem, gdy klikniesz ikonę, preset zostanie zaktualizowany.
        </li>
        <li><strong>Aktywowanie presetów</strong>: Kliknij na nazwę presetu, aby go aktywować.</li>
        <li><strong>Zmiana nazwy presetów</strong>: Kliknij ikonę ołówka, aby zmienić nazwę presetu.</li>
        <li><strong>Usuwanie presetów</strong>: Kliknij ikonę kosza, aby usunąć preset.</li>
      </ul>
    </article>
    <article class="prose">
      <h3>Udostępnianie miejsc</h3>
      <ul>
        <li>
          <strong>Po co udostępniać miejsca?</strong>: „Jestem w Merrie, dwa mosty na północ od Petra Dei w Wyth, na lewym brzegu rzeki." <br>
          "Wejście do lochu jest w Badlands na południowy zachód od Armanhac, za dużą formacją skalną przy zamku Zebian poziomu 3."<br>
          Dzielenie się dokładnymi lokalizacjami ze znajomymi jest ważne w Pax Dei – ale nie zawsze łatwe. <strong>PaxmaP ułatwia dzielenie się miejscami</strong> dzięki numerom każdego miejsca.
        </li>
        <li><strong>Numery miejsc</strong>: Kliknij na miejsce na mapie, aby odczytać numer. Twój znajomy może wprowadzić ten numer w pole wyszukiwania nad filtrami.</li>
        <li><strong>Udostępnianie miejsc</strong>: Użyj funkcji „Kopiuj do schowka" w szczegółach znacznika, aby skopiować i udostępnić bezpośredni link.</li>
      </ul>

      <h3>Obrazy</h3>
      <ul>
        <li><strong>Wyświetlanie obrazów</strong>: Kliknij „Pokaż więcej zdjęć" w szczegółach znacznika, aby zobaczyć wszystkie obrazy miejsca w galerii.</li>
      </ul>
      <ul>
        <li><strong>Dodawanie obrazów</strong>: Możesz dodać do 4 obrazy do miejsc, aby lepiej je opisać lub zilustrować. Musisz być zalogowany, aby to zrobić.</li>
      </ul>
      <ul>
        <li><strong>Zastępowanie obrazów</strong>: Gdy tylko prześlesz nowy obraz dla miejsca, twój najstarszy obraz zostanie zastąpiony.</li>
      </ul>
      <ul>
        <li><strong>Źródła obrazów</strong>: Możesz przesyłać obrazy ze swojego komputera, przeciągać i upuszczać je w obszar przesyłania lub po prostu wkleić za pomocą Ctrl+V ze schowka.</li>
      </ul>
      <ul>
        <li><strong>Edycja obrazów</strong>: Obrazy są automatycznie przycinane. Za pomocą niebieskiego przycisku na twoich obrazach możesz zdefiniować inne obszary przycięcia przed przesłaniem.</li>
      </ul>
      <ul>
        <li><strong>Kolejność obrazów</strong>: Obraz przesłany ostatnio przez kogokolwiek jest zawsze wyświetlany jako pierwszy w szczegółach znacznika.</li>
      </ul>

      <h3>Gra fabularna</h3>
      <ul>
        <li>
          <strong>Widoczność</strong>: Po zalogowaniu znajdziesz ustawienia widoczności w menu użytkownika. Tutaj możesz wybrać, które miejsca chcesz widzieć na mapie.
        </li>
        <li>
          <strong>Klan i gildia</strong>: Aby zmienić widoczność miejsc klanu lub gildii, musisz zalogować się przez Discord i wybrać swój klan lub gildię.
        </li>
      </ul>

      <h3>Dodawanie, edycja lub usuwanie miejsc</h3>
      <ul>
        <li>
          <strong>Uprawnienia edycji</strong>: Aby edytować, dodawać lub usuwać miejsca, musisz być zalogowany. Możesz edytować tylko znaczniki, które sam utworzyłeś, chyba że jesteś dedykowanym edytorem.
        </li>
        <li>
          <strong>Dodawanie nowych miejsc</strong>: Kliknij ikonę „+" po prawej stronie kategorii, aby dodać nowe miejsce na mapie. Na mapie pojawi się znacznik, który możesz przeciągnąć w żądane miejsce. Obok znacznika otworzy się formularz, w którym możesz wprowadzić dodatkowe informacje. Kliknij „Zapisz", aby dodać miejsce.
        </li>
        <li>
          <strong>Dodawanie nowych miejsc – skróty</strong>: Możesz także dodać nowe miejsce, przytrzymując klawisz Alt i klikając w wybrane miejsce na mapie. Nowe miejsce zostanie utworzone na podstawie najnowszego wpisu z twojej historii.
          Aby zapisać nowe miejsce, zamiast klikać przycisk „Zapisz”, możesz po prostu nacisnąć „Alt + S”, aby szybko je zapisać.
        </li>
        <li>
          <strong>Edycja miejsc</strong>: Kliknij dwukrotnie na miejsce, aby rozpocząć tryb edycji. Możesz zmienić pozycję, edytować opis lub usunąć miejsce.
        </li>
        <li>
          <strong>Twoje miejsca</strong>: Miejsca, które utworzyłeś, mają jasnopomarańczowe tło.
        </li>
      </ul>

      <h3>Prywatność</h3>
      <ul>
        <li>
          <strong>Minimalizacja danych</strong>: PaxmaP przechowuje jak najmniej danych na serwerze.
        </li>
        <li><strong>Dane logowania</strong>: Jeśli się zalogujesz, zapisujemy twoją nazwę użytkownika na naszym serwerze.</li>
        <li>
          <strong>Dane znaczników</strong>: Jeśli dodajesz miejsca, są one powiązane z twoim kontem użytkownika.
        </li>
        <li>
          <strong>Zapisywane tylko lokalnie w przeglądarce</strong>: Filtry, historia, presety, członkostwo w gildii, język i ustawienia są zapisywane tylko lokalnie w twojej przeglądarce.
        </li>
      </ul>
    </article>
  </div>
</div>

</template>

<style lang="css" scoped>
h2 {
  font-size: 3rem;
  font-weight: bold;
  color: rgb(221, 117, 30);
}

h3 {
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
