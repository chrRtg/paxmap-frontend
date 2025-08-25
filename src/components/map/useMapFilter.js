import { watch } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { MAP_CONSTANTS } from '@/constants/constants.ts'
import { useStringUtils } from '@/composables/useStringUtils'


export function useMapFilterComposable() {
  const mapStore = useMapStore()
  const { reduceString } = useStringUtils()

  function initMapFilter() {
    buildMapFilter()
    console.log('Map filter initialized with state:', mapStore.filterstate)


    watch(mapStore.filterstate, (newVal, oldVal) => {
      console.log("filterstate changed from", oldVal, newVal)
    })


  }

  function buildMapFilter() {
    let filterstate = {}
    for (const [key, value] of Object.entries(mapStore.mapCategories)) {
      filterstate[value.slug] = new Object();
      filterstate[value.slug]['_state'] = 0;
      // Sort categories by localized name
      let sorted_category = Object.fromEntries(
        Object.entries(mapStore.mapCategories[key]['categories']).sort(([, a], [, b]) => a.name.localeCompare(b.name))
      );

      // add categories
      for (const [ckey, cvalue] of Object.entries(sorted_category)) {
        filterstate[value.slug][cvalue.slug] = false;
      }

    }
    mapStore.setFilterState(filterstate)
  }



  function showMapLayer(catgroup, category) {
    mapStore.map.addLayer(mapStore.mapData['kerys']['mapdatalayer'][catgroup][category]);
  }
  function hideMapLayer(catgroup, category) {
    mapStore.map.removeLayer(mapStore.mapData['kerys']['mapdatalayer'][catgroup][category]);
  }

  return {
    initMapFilter,
    showMapLayer,
    hideMapLayer
  }
}
