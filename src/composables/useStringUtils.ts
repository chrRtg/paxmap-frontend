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
  return { uuidv4, reduceString, rot13 }
}
