import { useUserStore } from '@/stores/userstore'

/**
 * Requests to the API are authenticated by the session cookie, which the browser
 * sends by itself. Writing requests additionally have to repeat the CSRF token
 * from the XSRF-TOKEN cookie in a header, see Laravel Sanctum.
 */
const READING_METHODS = ['GET', 'HEAD', 'OPTIONS']

export function getXsrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ''
}

export async function refreshCsrfCookie(): Promise<void> {
  // the route lives next to, not below, the API
  const url = new URL('../sanctum/csrf-cookie', import.meta.env.VITE_API_URL)
  const response = await fetch(url, { credentials: 'include' })
  if (!response.ok) {
    throw new Error(`CSRF cookie request failed: ${response.status}`)
  }
}

/**
 * fetch() for the API.
 * @param url full URL of an API endpoint
 * @param init options as for fetch()
 */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const writing = !READING_METHODS.includes((init.method ?? 'GET').toUpperCase())

  const send = () => {
    const headers = new Headers(init.headers)
    headers.set('Accept', 'application/json')
    if (writing) headers.set('X-XSRF-TOKEN', getXsrfToken())
    return fetch(url, { ...init, headers, credentials: 'include' })
  }

  if (writing && !getXsrfToken()) await refreshCsrfCookie()
  let response = await send()
  if (writing && response.status === 419) {
    // the token belonged to a session which has expired in the meantime
    await refreshCsrfCookie()
    response = await send()
  }

  // not (or no longer) logged in
  if (response.status === 401) useUserStore().clearUser()

  return response
}
