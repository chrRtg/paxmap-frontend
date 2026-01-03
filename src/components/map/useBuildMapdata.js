import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { usePDServerComposable } from '@/components/map/usePDServer'
import { useStringUtils } from '@/composables/useStringUtils'
import * as L from 'leaflet'
import { watch, nextTick } from 'vue'


export function useBuildMapdataComposable() {
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const { pdServerCheck } = usePDServerComposable()
  const { reduceString } = useStringUtils()


  let locationFromApiCache = null;

  function buildMapData(
    categoriesFromApi = null,
    locationFromApi = null,
    serversFromApi = null,
    skipServerCheck = false
  ) {
    locationFromApiCache = locationFromApi // we need this later for rebuilds
    mapStore.pdServerList = serversFromApi
    if (skipServerCheck === false) {
      pdServerCheck()
    }
    CreateMapCategorystorage(categoriesFromApi)
    fillMapdata(locationFromApiCache)
  }

  watch(() => userStore.server, (newServer, oldServer) => {
    if (newServer.id !== oldServer.id) {
      // server has changed, rebuild map data
      clearMapData()
      nextTick(() => {
        fillMapdata(locationFromApiCache)
        mapStore.mapDataChanged++  // trigger filter update
      })
    }
  });

  /**
   * Creates a structured object we finally keep all map-layers, markers and text, build from API categories and the basemaps object.
   * @param {Array} categories - The API categories.
   * @returns {Object} The structured category object.
   */
  function CreateMapCategorystorage(categories) {
    let mapCategories = new Object();
    for (let key in categories) {
      var c_slug = reduceString(categories[key].cat_slug);
      var ct_slug = reduceString(categories[key].cattype_slug);

      // create category and subcategories in mapCategories

      // category type in object? Otherwise add him
      if (!mapCategories.hasOwnProperty(ct_slug)) {
        mapCategories[ct_slug] = {
          tid: categories[key].cattype_id,
          slug: ct_slug,
          name: categories[key]['cattype_name_' + userStore.language] ? categories[key]['cattype_name_' + userStore.language] : categories[key]['cattype_name'],
          mapspec: categories[key].cattype_mapspec,
          order: categories[key].cattype_order,
        };
        mapCategories[ct_slug]['categories'] = new Object();
        // add a map layer for this category into each map
        mapStore.basemaps.forEach((mapval) => {
          let mapname = reduceString(mapval.name);
          if (!mapStore.mapData[mapname]) {
            mapStore.mapData[mapname] = {};  // make sure parent exists
          }
          if (!mapStore.mapData[mapname].mapdatalayer) {
            mapStore.mapData[mapname].mapdatalayer = {};  // create mapdatalayer if missing
          }
          mapStore.mapData[mapname].mapdatalayer[ct_slug] = {};
        });
      }
      // add category entry
      if (!mapCategories[ct_slug]['categories'].hasOwnProperty(c_slug)) {
        mapCategories[ct_slug]['categories'][c_slug] = {
          tid: categories[key].cattype_id,
          id: categories[key].cat_id,
          type: categories[key].loc_type,
          slug: c_slug,
          name: categories[key]['cat_name_' + userStore.language] ? categories[key]['cat_name_' + userStore.language] : categories[key]['cat_name'],
          icon: (categories[key].cat_icon ? `${import.meta.env.VITE_MAPTILES_URL}storage/` + categories[key].cat_icon : 'images/icons/img404.png'),
        };
        mapStore.mapCategoriesLookup[c_slug] = {
          id: categories[key].cat_id,
          type: categories[key].loc_type,
          name: categories[key]['cat_name_' + userStore.language] ? categories[key]['cat_name_' + userStore.language] : categories[key]['cat_name'],
          slug: c_slug,
          ct: ct_slug,
          icon: (categories[key].cat_icon ? `${import.meta.env.VITE_MAPTILES_URL}storage/` + categories[key].cat_icon : 'images/icons/img404.png'),
        };
        // add a map layer for this subcategory into each map
        mapStore.basemaps.forEach((mapval) => {
          let mapname = reduceString(mapval.name);
          mapStore.mapData[mapname]['mapdatalayer'][ct_slug][c_slug] = L.layerGroup();
        });
      }
    }
    mapStore.setMapCategories(mapCategories)

  }

  /**
   * Fill map data with markers from locations.
   * parse locations into data structure "Mapdata" and map markers to the layer
   *
   * @param {Object[]} locations - Array of location objects.
   */
  function fillMapdata(locations) {
    //console.log(locations)

    if (!locations || !Array.isArray(locations)) {
      return;
    }

    locations.forEach((location) => {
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
