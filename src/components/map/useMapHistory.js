import { useUserStore } from '@/stores/userstore'


export function useMapHistoryComposable() {
  const HISTORY_LIMIT = 7
  const userStore = useUserStore()

  function addMapHistoryEntry(categorySlug) {
    let arr = userStore.getHistory
    if (!arr.includes(categorySlug)) {
      arr.unshift(categorySlug)
      if (arr.length > HISTORY_LIMIT) {
        arr.pop()
      }
      userStore.setHistory(arr)
    }
  }

  return {
    addMapHistoryEntry,
  }
}
