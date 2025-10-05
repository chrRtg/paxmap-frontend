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
  'PaxmaP for Pax De :: Help. How to use the interactive map of Pax Dei. Find out how to navigate, filter, and share locations on PaxmaP.'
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
  <!--
  # Next Language
   -->
<div v-if="userStore.getLanguage === 'de'" class="overflow-auto p-5">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <h1>PaxmaP - Hilfe</h1>
    <p class="mb-3 text-lg">
      Erkunde die vielfältige Welt von <strong>Pax Dei</strong> mit PaxmaP – deiner interaktiven Karte. Entdecke Ressourcen, Pflanzen, Tiere, Brücken, versteckte Zugänge und andere Geheimnisse in den Regionen Merrie, Kerys, Inis Gallia, Lyonesse und Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h2>Erste Schritte</h2>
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

      <h2>Karten-Navigation</h2>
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

      <h2>Filter und Verlauf</h2>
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
      <h2>Presets</h2>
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
      <h2>Orte teilen</h2>
      <ul>
        <li>
          <strong>Warum Orte teilen?</strong>: „Ich bin in Merrie, zwei Brücken nördlich von Petra Dei in Wyth, am linken Flussufer.“ <br>
          „Der Dungeon-Eingang ist in den Badlands südwestlich von Armanhac, hinter der großen Felsformation beim Tier-3-Zebian-Schloss.“<br>
          Genaue Orte mit Freunden zu teilen ist in Pax Dei wichtig – aber nicht immer einfach. <strong>PaxmaP erleichtert das Teilen von Orten</strong> durch die Nummern jedes Ortes.
        </li>
        <li><strong>Ortsnummern</strong>: Klicke auf einen Ort auf der Karte, um die Nummer zu lesen. Dein Freund kann diese Nummer in das Suchfeld über den Filtern eingeben.</li>
        <li><strong>Orte teilen</strong>: Nutze die „In Zwischenablage kopieren“-Funktion in den Marker-Details, um einen direkten Link zu kopieren und zu teilen.</li>
      </ul>

      <h2>Rollenspiel</h2>
      <ul>
        <li>
          <strong>Sichtbarkeit</strong>: Nach dem Login findest du Sichtbarkeitseinstellungen im Benutzermenü. Hier kannst du auswählen, welche Orte du auf der Karte sehen möchtest.
        </li>
        <li>
          <strong>Clan & Gilde</strong>: Um die Sichtbarkeit von Clan- oder Gildenorten zu ändern, musst du dich mit Discord anmelden und deinen Clan oder deine Gilde auswählen.
        </li>
      </ul>

      <h2>Ort hinzufügen, bearbeiten oder löschen</h2>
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
          <strong>Deine Orte</strong>: Orte, die du erstellt hast, haben einen hellorangenen Hintergrund.
        </li>
      </ul>

      <h2>Datenschutz</h2>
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
    <h1>PaxmaP - Aide</h1>
    <p class="mb-3 text-lg">
      Explorez le monde riche de <strong>Pax Dei</strong> avec PaxmaP – votre carte interactive essentielle. Découvrez les minerais, plantes, animaux, ponts, passages secrets et autres mystères dans les régions de Merrie, Kerys, Inis Gallia, Lyonesse et Ancien.
    </p>
  </div>
  <hr class="my-6 border-t border-primary-600"></hr>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <article class="prose">
      <h2>Premiers pas</h2>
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

      <h2>Navigation sur la carte</h2>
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

      <h2>Filtre et historique</h2>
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
      <h2>Présélections</h2>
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
      <h2>Partager des emplacements</h2>
      <ul>
        <li>
          <strong>Pourquoi partager des emplacements ?</strong> : "Je suis à Merrie, deux ponts au nord de Petra Dei à Wyth, sur la rive gauche du fleuve." <br>
          "L'entrée du donjon est dans les badlands au sud-ouest d'Armanhac, derrière la grande formation rocheuse du château Zebian tier3."<br>
          Partager des emplacements exacts avec des amis est essentiel dans Pax Dei – mais pas toujours facile. <strong>PaxmaP facilite le partage d'emplacements</strong> grâce aux numéros de chaque emplacement.
        </li>
        <li><strong>Numéros d’emplacement</strong> : Cliquez sur n’importe quel emplacement sur la carte pour lire son numéro. Votre ami peut entrer ce numéro dans la boîte de recherche au-dessus des filtres.</li>
        <li><strong>Partager des emplacements</strong> : Utilisez la fonction "copier dans le presse-papiers" dans les détails du marqueur pour copier un lien direct vers l’emplacement et le partager.</li>
      </ul>

      <h2>Roleplay</h2>
      <ul>
        <li>
          <strong>Visibilité</strong> : Après connexion, vous trouverez les paramètres de visibilité dans le menu utilisateur. Vous pouvez choisir quels emplacements voir sur la carte.
        </li>
        <li>
          <strong>Clan & Guilde</strong> : Pour changer la visibilité des emplacements du clan ou de la guilde, connectez-vous avec Discord et sélectionnez votre clan ou guilde.
        </li>
      </ul>

      <h2>Ajouter, modifier ou supprimer un emplacement</h2>
      <ul>
        <li>
          <strong>Permission d’édition</strong> : Pour ajouter, modifier ou supprimer des emplacements, vous devez être connecté. Vous ne pouvez modifier que les marqueurs que vous avez créés, sauf si vous êtes éditeur dédié.
        </li>
        <li>
          <strong>Ajouter de nouveaux emplacements</strong> : Cliquez sur l’icône "+" à droite d’une catégorie pour ajouter un nouvel emplacement pour cet élément sur la carte. Un marqueur apparaît sur la carte que vous pouvez déplacer à la position désirée. À côté du marqueur, un formulaire s’ouvre pour ajouter des informations supplémentaires. En appuyant sur "Enregistrer", l’emplacement est ajouté à la carte.
        </li>
        <li>
          <strong>Modifier les emplacements</strong> : Double-cliquez sur un emplacement pour entrer en mode édition. Vous pouvez changer sa position, modifier sa description ou le supprimer.
        </li>
        <li>
          <strong>Vos emplacements</strong> : Les emplacements que vous avez créés ont un fond orange clair.
        </li>
      </ul>

      <h2>Confidentialité des données</h2>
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
