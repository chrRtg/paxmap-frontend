import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useMapHistoryComposable } from '@/components/map/useMapHistory.js'
import { useStringUtils } from '@/composables/useStringUtils'
import { watch } from 'vue'


export function useMapFilterComposable() {
  let filterSetupDone = false
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const { addMapHistoryEntry } = useMapHistoryComposable()
  const { reduceString } = useStringUtils()

  function initMapFilter() {
    setupFilterstate()
    filterForceShowChanged() // in case we have a forced category to show but we received the watch event too early
    renderFilterState()
  }

  watch(() => mapStore.mapDataChanged, (newVal, oldVal) => {
    renderFilterState()
  })

  watch(() => mapStore.filterForceShow, (newVal, oldVal) => {
    filterForceShowChanged()
  })

  /**
   * If filterForceShow is changed, show the forced category
   * @returns void
   */
  function filterForceShowChanged() {
    if (!filterSetupDone) {
      return
    }
    if (mapStore.filterForceShow.group) {
      if (mapStore.filterForceShow.category) {
        trueFilterstate(reduceString(mapStore.filterForceShow.group), reduceString(mapStore.filterForceShow.category))
      } else {
        toggleFilterCategorySelection(mapStore.filterForceShow.group)
      }
    }
  }

  /**
   * Create the filterstate for all current categories and apply the user's choices
   * stored in localstorage. Categories added since the last visit get their default,
   * removed categories are dropped.
   */
  function setupFilterstate() {
    const filterstate = buildMapFilterstate()
    const stored = userStore.getFilterState || {}

    for (const [groupSlug, categories] of Object.entries(filterstate)) {
      for (const categorySlug of Object.keys(categories)) {
        if (stored[groupSlug]?.[categorySlug] !== undefined) {
          categories[categorySlug] = stored[groupSlug][categorySlug]
        }
      }
    }

    mapStore.setFilterState(filterstate)
    filterSetupDone = true
  }

  /**
   * create a flat datastructure to keep the state of the filter,
   * which category is shown/selected and which is hidden on the map
   *
   * These are the defaults, see setupFilterstate() for the user's stored choices
   *
   * @return Object filterstate
   */
  function buildMapFilterstate() {
    let filterstate = {}
    for (const [key, value] of Object.entries(mapStore.mapCategories)) {
      filterstate[value.slug] = new Object();
      filterstate[value.slug]['_state'] = 100;
      // Sort categories by localized name
      let sorted_category = Object.fromEntries(
        Object.entries(mapStore.mapCategories[key]['categories']).sort(([, a], [, b]) => a.name.localeCompare(b.name))
      );

      // add categories
      for (const [ckey, cvalue] of Object.entries(sorted_category)) {
        // if value.slug is one of poi, roleplay, structures, sitesdungeons set them to true as the map default
        if (['poi', 'roleplay', 'structures', 'sitesdungeons'].includes(value.slug)) {
          filterstate[value.slug][cvalue.slug] = true;
        } else {
          filterstate[value.slug][cvalue.slug] = false;
        }
      }

    }
    return (filterstate)
  }

  /**
   * Show or hide all categories in a category group
   * Show if _state is < 50, hide if _state is >50
   * Enabele them in the filter and show them on the map
   * @param groupSlug String  CategoryTypeSlug
   */
  function toggleFilterCategorySelection(groupSlug) {
    const sval = mapStore.filterstate[groupSlug]._state > 50 ? false : true // enable or disable all in category group?
    mapStore.filterstate[groupSlug]._state = sval ? 100 : 0

    for (const [categorySlug, value] of Object.entries(mapStore.filterstate[groupSlug])) {
      if (categorySlug.startsWith('_')) {
        continue
      }
      mapStore.filterstate[groupSlug][categorySlug] = sval
      showOrHideCategory(groupSlug, categorySlug)
    }
  }

  /**
   * Toggle category visibility on the map.
   * @groupSlug String  CategoryTypeSlug
   * @categorySlug  String  CatgegoryType
   */
  function toggleCategory(groupSlug, categorySlug) {
    // toggle value
    mapStore.filterstate[groupSlug][categorySlug] = !mapStore.filterstate[groupSlug][categorySlug]
    showOrHideCategory(groupSlug, categorySlug, true)
  }

  /**
     * calclulate the percentage of enabled categories in a category group
     * store the rounded integer in _state of each category group
     */
  function calculateCategoryGroupPercentage() {
    let truecount = 0
    let count = 0
    for (const [categoryGroupSlug, cgvalue] of Object.entries(mapStore.filterstate)) {
      truecount = 0
      count = 0
      for (const [categorySlug, cvalue] of Object.entries(cgvalue)) {
        if (categorySlug.startsWith('_')) {
          continue
        }
        count++
        if (cvalue) {
          truecount++
        }
      }
      mapStore.filterstate[categoryGroupSlug]._state = Math.round((truecount / count) * 100)
    }
  }

  /**
   * Show or hide all categories on the map depending on the filterstate
   */
  function renderFilterState() {
    for (const [categoryGroupSlug, cgvalue] of Object.entries(mapStore.filterstate)) {
      for (const [categorySlug, cvalue] of Object.entries(cgvalue)) {
        if (categorySlug.startsWith('_')) {
          continue
        }
        showOrHideCategory(categoryGroupSlug, categorySlug)
      }
    }
  }

  /**
   * Depending on the filterstate, show or hide the category on the map
   * @param groupSlug
   * @param categorySlug
   */
  function showOrHideCategory(groupSlug, categorySlug, addToHistory = false) {
    if (mapStore.filterstate[groupSlug][categorySlug]) {
      showMapLayer(groupSlug, categorySlug)
      if (addToHistory) {
        addMapHistoryEntry(categorySlug)
      }
    } else {
      hideMapLayer(groupSlug, categorySlug)
    }
    userStore.setFilterState(mapStore.filterstate)
    calculateCategoryGroupPercentage()
  }

  /**
   * Set Filterstate to true, ensure the category is shown on the map
   * @param groupSlug
   * @param categorySlug
   */
  function trueFilterstate(groupSlug, categorySlug) {
    if (mapStore.filterstate[groupSlug] !== undefined && mapStore.filterstate[groupSlug][categorySlug] !== undefined) {
      mapStore.filterstate[groupSlug][categorySlug] = true
    }

    showOrHideCategory(groupSlug, categorySlug)
  }

  /**
   * Set Filterstate to true, ensure the category is hidden on the map
   * @param groupSlug
   * @param categorySlug
   */
  function falseFilterstate(groupSlug, categorySlug) {
    mapStore.filterstate[groupSlug][categorySlug] = false
    showOrHideCategory(groupSlug, categorySlug)
  }

  /**
   * Add a layer to the map
   * @param catgroup
   * @param category
   */
  function showMapLayer(catgroup, category) {
    mapStore.map.addLayer(mapStore.mapData[mapStore.mapname]['mapdatalayer'][catgroup][category])
  }

  /**
   * Remove a layer from the map
   * @param catgroup
   * @param category
   */
  function hideMapLayer(catgroup, category) {
    mapStore.map.removeLayer(mapStore.mapData[mapStore.mapname]['mapdatalayer'][catgroup][category])
  }


  /**
  * Deactivate all layers of a map
  *
  * @param {*} mapname
  */
  function hideMap(mapname) {
    // remove old map
    if (mapname) {
      for (let ct_slug in mapStore.mapData[mapname]['mapdatalayer']) {
        for (let c_slug in mapStore.mapData[mapname]['mapdatalayer'][ct_slug]) {
          mapStore.map.removeLayer(mapStore.mapData[mapname]['mapdatalayer'][ct_slug][c_slug]);
        }
      }
    }
  }

  return {
    initMapFilter,
    toggleFilterCategorySelection,
    toggleCategory,
    trueFilterstate,
    falseFilterstate,
    renderFilterState,
    showMapLayer,
    hideMapLayer,
    hideMap
  }
}
