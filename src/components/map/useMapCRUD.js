import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useMapHistoryComposable } from '@/components/map/useMapHistory'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'
import { useBuildMapdataComposable } from './useBuildMapdata'
import { useStringUtils } from '@/composables/useStringUtils'


export function useMapCRUDComposable() {
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const mapHistory = useMapHistoryComposable()
  const { addMarkerToMap } = useBuildMapdataComposable()
  const { reduceString } = useStringUtils()
  const { t } = useI18n()

  let lastMarker = null

  /**
   * Create a new location
   *
   * @param {*} locData Location data object
   * @returns {void} This function does not return a value directly; it performs a fetch request and handles the response asynchronously.
   * @throws Will show a toast error if the HTTP request fails or if there is a network error.
   */
  async function createLocation(locData) {
    // Add anything we add also  to the history, It's very likely the user will want to add more locations of the same category
    mapHistory.addMapHistoryEntry(locData.c_slug)

    const raw = JSON.stringify({
      "lon": locData.lng.toFixed(3),
      "lat": locData.lat.toFixed(3),
      "description": locData.description,
      "categorie_id": mapStore.mapCategoriesLookup[locData.c_slug].id,
      "map_id": getMapIdByTechname(mapStore.mapname),
      "pdserver_id": userStore.getServer.id,
      "clan_id": userStore.getGuildId,
    })

    const requestOptions = {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.atok}`,
        'Accept': 'application/json',
      },
      body: raw,
      redirect: "follow"
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}pdlocations`, requestOptions);
      if (!response.ok) {
        toast.error(t('mapedit.error.http_create_err', { msg: response.status }), { "autoClose": 10000 })
      }
      const result = await response.text();
      createLocationCallback(result);
    } catch (error) {
      toast.error(t('mapedit.error.http_create_err_unspec', { msg: error.message }), { "autoClose": 10000 });
    }
  }


  /**
   *  Callback function to handle the result of the createLocation fetch request.
   *
   * @param {*} result  The response text from the fetch request, expected to be a JSON string containing the created location data.
   */
  function createLocationCallback(result) {
    // Optionally parse result if it's JSON
    const data = JSON.parse(result);
    if (data.location) {
      toast.success(t('mapedit.info.location_created'), { "autoClose": 10000 });
      mapStore.fireMarkerCreateTrigger(data.location)
    }
  }


  /**
     * Update location data
     *
     * @param {*} location Location data object
     * @param {*} latlng {lat: number, lng: number}
     * @param {*} description string
     * @returns {void} This function does not return a value directly; it performs a fetch request and handles the response asynchronously.
     * @throws Will show a toast error if the HTTP request fails or if there is a network error.
     */
  async function updateLocation(location, latlng, description) {
    const raw = JSON.stringify({
      "lon": latlng.lng.toFixed(3),
      "lat": latlng.lat.toFixed(3),
      "description": description
    });

    const requestOptions = {
      method: "PUT",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.atok}`,
        'Accept': 'application/json',
      },
      body: raw,
      redirect: "follow"
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}pdlocations/${location.pd_id}`, requestOptions);
      if (!response.ok) {
        toast.error(t('mapedit.error.http_update_err', { msg: response.status }), { "autoClose": 10000 })
      }
      const result = await response.text();
      updateSingleLocation(location.pd_id);
    } catch (error) {
      toast.error(t('mapedit.error.http_update_err_unspec', { msg: error.message }), { "autoClose": 10000 });
    }
  }


  /**
   * Fetch and update a single location by ID
   * Removes the old marker and recreates it with updated data
   *
   * @param {number} loc_id The location ID to update
   * @returns {Promise<void>}
   * @throws Will show a toast error if the HTTP request fails or if there is a network error.
   */
  async function updateSingleLocation(loc_id) {
    const requestOptions = {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.atok}`,
        'Accept': 'application/json',
      },
      redirect: "follow"
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}pdlocations?l=${loc_id}`, requestOptions);
      if (!response.ok) {
        toast.error(t('mapedit.error.http_fetch_err', { msg: response.status }), { "autoClose": 10000 })
        return;
      }
      const result = await response.json();

      if (result && result[0] && result.length > 0) {
        const location = result[0];

        // Remove this location's old marker from its layer, other markers stay
        const ctSlug = reduceString(location.cattype_slug);
        const cSlug = reduceString(location.cat_slug);
        const layerGroup = mapStore.mapData[location.mapname]?.['mapdatalayer']?.[ctSlug]?.[cSlug];

        layerGroup?.getLayers()
          .filter((layer) => layer.options.myCustomId === location.pd_id)
          .forEach((layer) => layerGroup.removeLayer(layer));

        // Re-Add the updated marker to the map
        addMarkerToMap(location);
      }
    } catch (error) {
      console.error('Error fetching updated location:', error);
      toast.error(t('mapedit.error.http_fetch_err_unspec', { msg: error.message }), { "autoClose": 10000 });
    }
  }

  /**
   * Delete a location
   * @param {*} location  Location data object
   * @param {*} marker  Leaflet marker object
   */
  async function deleteLocation(location, marker) {
    lastMarker = marker

    const requestOptions = {
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userStore.atok}`,
        'Accept': 'application/json',
      },
      redirect: "follow"
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}pdlocations/${location.pd_id}`, requestOptions);
      if (!response.ok) {
        toast.error(t('mapedit.error.http_delete_err', { msg: response.status }), { "autoClose": 10000 })
      }
      const result = await response.text();
      deleteLocationCallback(result);
    } catch (error) {
      toast.error(t('mapedit.error.http_delete_err_unspec', { msg: error.message }), { "autoClose": 10000 });
    }

  }

  /**
   * Callback function to handle the result of the deleteLocation fetch request.
   * @param {*} result The response text from the fetch request, expected to be a JSON string containing the id of the deleted location.
   */
  function deleteLocationCallback(result) {
    const data = JSON.parse(result);
    if (data.id) {
      toast.success(t('mapedit.info.location_deleted'));
      mapStore.map.removeLayer(lastMarker);
      delete mapStore.mapDataFlat[data.id]
    }
  }

  function getMapIdByTechname(techname) {
    const found = mapStore.basemaps.find(b => b.techname === techname)
    return found ? found.mapid : null
  }

  return {
    createLocation,
    updateLocation,
    updateSingleLocation,
    deleteLocation,
  }
}
