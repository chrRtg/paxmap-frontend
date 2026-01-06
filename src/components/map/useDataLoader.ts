import { computed, toRaw } from 'vue'
import { useMapStore } from '@/stores/mapstore'
import { useUserStore } from '@/stores/userstore'
import { useMultiFetch } from '@/composables/useMultiFetch'
import { useStringUtils } from '@/composables/useStringUtils'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'

export function useDataLoaderComposable() {
  const mapStore = useMapStore()
  const userStore = useUserStore()
  const { reduceString } = useStringUtils()
  const { t } = useI18n()

  const urls = [
    import.meta.env.VITE_API_URL + 'categories',
    import.meta.env.VITE_API_URL + 'pdlocations',
  ]

  const { results, fetchData } = useMultiFetch(urls)
  const fetchedData = computed(() => results.value.map((r) => r.data))

  /**
   * Fetch Categories, Locations and Serversdata from the API and handle errors
   * @return {Promise<void>}
   */
  async function fetchCLFromApi() {
    // fetch all data from the API
    await fetchData()

    // log errors from within the component
    results.value.forEach((r, i) => {
      if (!r.success) {
        console.error(`InitMap, FetchAPI Endpoint ${i + 1} failed:`, r.error)
        const msg =
          r.error && typeof r.error === 'object' && 'message' in r.error
            ? String((r.error as Record<string, unknown>).message)
            : String(r.error ?? '')
        toast.error(t('mapedit.error.http_err_fetch', { cnt: i + 1, msg }), {
          autoClose: 10000,
        })
      }
    })

    // only if ALL endpoints were successfully fetched
    const allSuccessful = results.value.every((r) => r.success)
    if (allSuccessful) {
      if (fetchedData.value[1]) {
        flattenLocations(fetchedData.value[1] as unknown as Record<string, unknown>[])
      }
      if (fetchedData.value[0]) {
        createMapCategoriesLookup(fetchedData.value[0] as unknown as Record<string, unknown>[])
      }
      // console.log('categorie', toRaw(mapStore.mapCategoriesLookup))
      // console.log('locations', toRaw(mapStore.mapDataFlat))

      mapStore.mapDataLoaded = true
    }
  }

  /**
   * Create a lookup object 'mapStore.mapDataFlat' for locations
   * @param locations
   */
  function flattenLocations(locations: Record<string, unknown>[]) {
    locations.forEach((location) => {
      ;(mapStore.mapDataFlat as unknown as Record<string, unknown>)[location.pd_id as string] =
        location
    })
  }

  /**
   * Create a lookup object 'mapStore.mapCategoriesLookup' for map categories
   * @param categories
   */
  function createMapCategoriesLookup(categories: Record<string, unknown>[]) {
    for (const category of categories) {
      const c_slug = reduceString(category.cat_slug as string)
      const ct_slug = reduceString(category.cattype_slug as string)

      ;(mapStore.mapCategoriesLookup as unknown as Record<string, unknown>)[c_slug as string] = {
        id: category.cat_id,
        type: category.loc_type,
        name: category['cat_name_' + userStore.language]
          ? category['cat_name_' + userStore.language]
          : category['cat_name'],
        slug: c_slug,
        ctname: category['cattype_name_' + userStore.language]
          ? category['cattype_name_' + userStore.language]
          : category['cattype_name'],
        ct: ct_slug,
        icon: category.cat_icon
          ? `${import.meta.env.VITE_MAPTILES_URL}storage/` + category.cat_icon
          : 'images/icons/img404.png',
        raw: category,
      }
    }
  }

  return { fetchCLFromApi }
}
