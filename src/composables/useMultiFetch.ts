// composables/useMultiFetch.ts
import { ref } from 'vue'

export interface ApiResult {
  success: boolean
  data: Record<string, unknown> | null
  error: string | null
}

export function useMultiFetch(urls: string[]) {
  const results = ref<ApiResult[]>([])
  const loading = ref<boolean>(false)

  async function fetchData() {
    loading.value = true
    results.value = [] // reset

    try {
      const settled = await Promise.allSettled(
        urls.map((url) =>
          fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(`${r.status} ${r.statusText}`))),
        ),
      )

      results.value = settled.map((result, _i) => {
        if (result.status === 'fulfilled') {
          return { success: true, data: result.value, error: null }
        } else {
          return { success: false, data: null, error: String(result.reason) }
        }
      })
    } catch (err) {
      // this should only catch unexpected errors
      console.error('Unexpected error in composables/useMultiFetch.ts:', err)
    } finally {
      loading.value = false
    }
  }

  return { results, loading, fetchData }
}
