import { useUserStore } from '@/stores/userstore'


export function useMapHistoryComposable() {
  const HISTORY_LIMIT = 7
  const userStore = useUserStore()

  /**
   * Add a category slug to the map history
   * If it already exists, move it to the first position
   * @param {*} categorySlug
   */
  function addMapHistoryEntry(categorySlug) {
    let arr = userStore.getHistory
    if (!arr.includes(categorySlug)) {
      // add to start of array, remove last if over limit
      arr.unshift(categorySlug)
      if (arr.length > HISTORY_LIMIT) {
        arr.pop()
      }
      userStore.setHistory(arr)
    } else {
      // move element existing in array to start
      arr = arr.filter((item) => item !== categorySlug)
      arr.unshift(categorySlug)
      userStore.setHistory(arr)
    }
  }

  /**
   * Get the first entry of the map history
   * @returns
   */
  function getFirstMapHistoryEntry() {
    const arr = userStore.getHistory
    if (arr.length > 0) {
      return arr[0]
    }
    return null
  }

  return {
    addMapHistoryEntry,
    getFirstMapHistoryEntry,
  }
}
