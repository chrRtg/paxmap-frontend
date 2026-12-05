/**
 * Escapes a string for use in HTML text and in quoted attribute values.
 * Needed wherever a library takes HTML as a string (Leaflet, lightGallery).
 *
 * @param value text which may come from other users
 * @returns escaped text, empty for null and undefined
 */
export function escapeHtml(value: unknown): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }
  return String(value ?? '').replace(/[&<>"']/g, (char) => entities[char])
}

export function useStringUtils() {
  /**
   * Converts the string to lowercase and removes all non-alphabetic characters.
   * Usefull for usage of named items as technical identifiers.
   *
   * @param strring String to be reduced
   * @returns string Reduced string
   */
  function reduceString(str: string) {
    return str.toLowerCase().replace(/[^a-z]/g, '')
  }

  /**
   * Create a V4 UUID
   * @returns string UUID
   */
  function uuidv4() {
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
      (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16),
    )
  }

  /**
   * ROT13 decoder
   * @param input string
   * @returns decoded string
   */
  function rot13(input: string): string {
    return input.replace(/[a-zA-Z]/g, (char) => {
      const base = char <= 'Z' ? 65 : 97
      return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base)
    })
  }

  /**
   * Function that takes a string and returns a string containing the first letter and,
   * if it exists, the first capital letter after the first character.
   * The result will be 1 or 2 characters long.
   *
   * @param str Input string
   * @returns string with first and next capital letter
   */
  function getFirstAndNextCapital(str: string): string {
    if (!str) return ''
    const first = str[0]
    const rest = str.slice(1)
    const nextCapital = rest.match(/[A-Z]/)
    return nextCapital ? first + nextCapital[0] : first
  }

  return { uuidv4, reduceString, rot13, getFirstAndNextCapital }
}
