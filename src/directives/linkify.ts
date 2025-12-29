// directives/linkify.ts
import type { Directive, DirectiveBinding } from 'vue'
import linkifyStr from 'linkify-string'

const linkifyDirective: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string>) {
    updateLinkify(el, binding.value)
  },
  updated(el: HTMLElement, binding: DirectiveBinding<string>) {
    updateLinkify(el, binding.value)
  },
}

function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

/**
 * Updates the innerHTML of the element with linkified text.
 * secures against XSS by validating URLs and escaping content.
 * valid URLs are only those starting with http:// or https://
 * validataion is done both via regex and URL parsing.
 * @param el
 * @param text
 * @returns
 */
function updateLinkify(el: HTMLElement, text: string) {
  if (!text) {
    el.innerHTML = ''
    return
  }

  const html = linkifyStr(text, {
    validate: {
      url: (value: string) => /^https?:\/\/.+/.test(value),
    },
    render: ({ attributes, content }: { attributes: Record<string, string>; content: string }) => {
      const href = attributes.href

      // Only allow http and https protocols
      if (!/^https?:\/\//.test(href)) {
        return escapeHtml(content)
      }

      // Additional validation: check for suspicious patterns
      try {
        const url = new URL(href)
        // Ensure protocol matches our whitelist after URL parsing
        if (!['http:', 'https:'].includes(url.protocol)) {
          return escapeHtml(content)
        }
      } catch {
        // Invalid URL
        return escapeHtml(content)
      }

      const safeAttrs: Record<string, string> = {
        href,
        target: '_blank',
        class: 'underline text-blue-300 hover:text-blue-500',
        rel: 'noopener noreferrer',
        title: href,
      }

      return `<a ${Object.entries(safeAttrs)
        .map(([k, v]) => `${k}="${escapeHtml(v)}"`)
        .join(' ')}>[LINK]</a>`
    },
  })

  el.innerHTML = html
}

export default linkifyDirective
