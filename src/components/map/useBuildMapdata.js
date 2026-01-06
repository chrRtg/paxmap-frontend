import { watch, nextTick, toRaw } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { usePDServerComposable } from '@/components/map/usePDServer.ts'
import { useStringUtils } from '@/composables/useStringUtils'
import * as L from 'leaflet'


export function useBuildMapdataComposable() {
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const { pdServerCheck } = usePDServerComposable()
  const { reduceString } = useStringUtils()


  function buildMapData(
    skipServerCheck = false
  ) {
    if (skipServerCheck === false) {
      pdServerCheck()
    }
    CreateMapCategorystorage()
    //console.log('CreateMapCategorystorage', toRaw(mapStore.mapCategories));
    fillMapdata()
    console.log('fillMapdata', toRaw(mapStore.mapData));
  }

  watch(() => userStore.server, (newServer, oldServer) => {
    if (newServer.id !== oldServer.id) {
      // server has changed, rebuild map data
      clearMapData()
      nextTick(() => {
        fillMapdata()
        mapStore.mapDataChanged++  // trigger filter update
      })
    }
  });

  /**
   * Creates a structured object we finally keep all map-layers, markers and text, build from API categories and the basemaps object.
   * @returns void
   */
  function CreateMapCategorystorage() {
    let mapCategories = new Object();
    for (let key in mapStore.mapCategoriesLookup) {
      let fcat = mapStore.mapCategoriesLookup[key];
      // create category and subcategories in mapCategories

      // category type in object? Otherwise add him
      if (!mapCategories.hasOwnProperty(fcat.ct)) {
        mapCategories[fcat.ct] = {
          tid: fcat.raw.cattype_id,
          slug: fcat.ct,
          name: fcat.ctname,
          mapspec: fcat.raw.cattype_mapspec,
          order: fcat.raw.cattype_order,
        };
        mapCategories[fcat.ct]['categories'] = new Object();
        // add a map layer for this category into each map
        mapStore.basemaps.forEach((mapval) => {
          let mapname = reduceString(mapval.name);
          if (!mapStore.mapData[mapname]) {
            mapStore.mapData[mapname] = {};  // make sure parent exists
          }
          if (!mapStore.mapData[mapname].mapdatalayer) {
            mapStore.mapData[mapname].mapdatalayer = {};  // create mapdatalayer if missing
          }
          mapStore.mapData[mapname].mapdatalayer[fcat.ct] = {};
        });
      }
      // add category entry
      if (!mapCategories[fcat.ct]['categories'].hasOwnProperty(fcat.slug)) {
        mapCategories[fcat.ct]['categories'][fcat.slug] = {
          tid: fcat.raw.cattype_id,
          id: fcat.id,
          type: fcat.raw.loc_type,
          slug: fcat.slug,
          name: fcat.name,
          icon: fcat.icon,
        };
        // add a map layer for this subcategory into each map
        mapStore.basemaps.forEach((mapval) => {
          let mapname = reduceString(mapval.name);
          mapStore.mapData[mapname]['mapdatalayer'][fcat.ct][fcat.slug] = L.layerGroup();
        });
      }
    }
    mapStore.setMapCategories(mapCategories)

  }

  /**
   * Fill map data with markers from locations.
   * parse locations into data structure "Mapdata" and map markers to the layer
   */
  function fillMapdata() {

    if (!mapStore.mapDataFlat || !Array.isArray(mapStore.mapDataFlat)) {
      return;
    }

    mapStore.mapDataFlat.forEach((location) => {
      // create marker
      addMarkerToMap(location);
    });
  }


  watch(
    () => mapStore.markerCreateTrigger,
    (data) => {
      addMarkerToMap(data.marker);
    },

  )

  /**
   * Put a location marker to the map.
   * @param {*} location
   * @returns
   */
  function addMarkerToMap(location) {

    // console.log('addMarkerToMap', toRaw(location));

    // ###tbd check if functionality is still implemented after the useDataLoader refactor
    // // prepare the parameters for the location fetch based on user marker visibility settings
    // const getloc_params = new URLSearchParams({
    //   scope: userStore.markervisibility,  me clan public
    //   clan_id: userStore.getGuildId ? userStore.getGuildId : null,
    // })

    const ctSlug = reduceString(location.cattype_slug);
    const cSlug = reduceString(location.cat_slug);

    mapStore.mapDataFlat[location.pd_id] = location // add to flat lookup table, even if differnt server

    // if categorytype of location is specific to a server check if current location matches current selected server
    if (location.cattype_mapspec != 0 && userStore.server.id != location.pdserver_id) {
      // no match, skip, don't show the location
      return;
    }

    // if category of icon not exists, skip this
    if (!mapStore.mapData[mapStore.mapname]['mapdatalayer'][ctSlug][cSlug]) {
      return;
    }

    // clan chack
    if (userStore.markervisibility === 'clan' && location.iamowner !== 1 && location.clan_id != userStore.getGuildId) {
      // location belongs to another clan, skip
      return;
    } else if (userStore.markervisibility === 'me' && location.iamowner !== 1) {
      // location belongs to another user, skip
      return;
    }



    let marker = null;
    switch (location.loc_type) {
      case 'location':
        marker = addLocationToMap(location, cSlug, ctSlug);
        break;
      case 'text':
        marker = addTextToMap(location, cSlug, ctSlug);
        break;
      default:
        console.warn('Unknown location type: ' + location.loc_type);
    }

    if (marker) {
      // Add marker to map data layer
      if (location.mapname && mapStore.mapData[location.mapname]) {
        mapStore.mapData[location.mapname]['mapdatalayer'][ctSlug][cSlug].addLayer(marker);
      }
    }   // if marker is in new state, add it to the new marker list}
  }

  /**
   * Clear all map data layers,
   * also clears the layers of the map itself
   * used when switching servers
   */
  function clearMapData() {
    for (let mapname in mapStore.mapData) {
      for (let ct_slug in mapStore.mapData[mapname]['mapdatalayer']) {
        for (let c_slug in mapStore.mapData[mapname]['mapdatalayer'][ct_slug]) {
          mapStore.map.removeLayer(mapStore.mapData[mapname]['mapdatalayer'][ct_slug][c_slug]) // remove layerGroup with all markers from map
          mapStore.mapData[mapname]['mapdatalayer'][ct_slug][c_slug] = L.layerGroup(); // reset layerGroup
        }
      }
    }
  }

  /**
   * Creates a location-marker for a location and binds a tooltip to it.
   * called by addMarkerToMap()
   * @param {Object} location - The location object containing lat, lon, description, etc.
   * @param {string} cSlug - The category slug.
   * @param {string} ctSlug - The category type slug.
   * @returns {L.Marker} - The created marker with tooltip.
   */
  function addLocationToMap(location, cSlug, ctSlug) {
    var tooltip_text = mapStore.mapCategoriesLookup[cSlug].name;
    var marker_class = 'marker_icon';

    // if location is owned by the user, highlight the marker background
    if (location.iamowner === 1) {
      marker_class = 'marker_ownericon';
    }

    // if location has a description, add it to the tooltip and highlight the marker
    if (location.description) {
      tooltip_text += '<br>' + location.description;
      marker_class += ' marker_desc_border'
    }

    marker_class += ` lid-${location.pd_id}`; // add a class with the location id for later access with getElementsByClassName

    // define icon
    var pdIcon = L.icon({
      iconUrl: mapStore.mapCategoriesLookup[cSlug].icon,
      iconSize: [32, 32], // size of the icon
      iconAnchor: [16, 16], // point of the icon which will correspond to marker's location
      //      shadowUrl: 'http://leafletjs.com/examples/custom-icons/leaf-shadow.png',
      shadowAnchor: [-6, 24],
      className: marker_class
    });

    if (location.gimg_cnt) {
      pdIcon.options.shadowUrl = '/img/camera16b.webp'
    }
    // Create a new marker
    const marker = new L.Marker([location.lat, location.lon], {
      draggable: false,
      myCustomId: location.pd_id,
      ct_slug: ctSlug,
      c_slug: cSlug,
      icon: pdIcon,
    });

    marker.bindTooltip(tooltip_text, {
      permanent: false,
      direction: 'bottom',
      offset: L.point(0, 14),
      noWrap: false,
      opacity: 0.9
    });

    marker.on('click', (e) => {
      onMarkerClick(e);
    });

    return marker;
  }


  /**
   * Creates a text-marker and binds a tooltip to it.
   * called by addMarkerToMap()
   * @param {Object} location - The location object containing lat, lon, description, etc.
   * @param {string} cSlug - The category slug.
   * @param {string} ctSlug - The category type slug.
   * @returns {L.Marker} - The created text-marker with tooltip.
   */
  function addTextToMap(location, cSlug, ctSlug) {

    const marker = L.marker([location.lat, location.lon], {
      icon: L.divIcon({
        html: '<div>' + location.description + '</div>',
        className: 'text-label',
        iconSize: null
      }),
      draggable: false,
      myCustomId: location.pd_id,
      ct_slug: ctSlug,
      c_slug: cSlug,
    });


    marker.on('click', (e) => {
      onMarkerClick(e);
    });

    return marker;
  }

  /**
 * Click and DoubleClick Event Listener for Marker Events.
 *
 * Depending on if a click or doubleClick is detected the respective event handlers are called.
 * @param {*} e Marker-Event
 */
  let eventMarkerClickCount = 0;
  let eventMarkerClickTimer;

  function onMarkerClick(e) {
    eventMarkerClickCount++;

    if (eventMarkerClickCount === 1) {
      eventMarkerClickTimer = setTimeout(function () {
        eventMarkerClickCount = 0;
        //openMarkerInfo(e);
        mapStore.fireOpenMarkerInfoTrigger(e);
      }, 300);
    } else if (eventMarkerClickCount === 2) {
      clearTimeout(eventMarkerClickTimer);
      eventMarkerClickCount = 0;
      //openMarkerCRUD(e);
      mapStore.fireOpenMarkerCRUDTrigger(e);
    }
  }

  return {
    buildMapData,
    addMarkerToMap,
  }
}
