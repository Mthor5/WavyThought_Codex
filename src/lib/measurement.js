const origin = 'https://www.wavythought.com'
const publicPaths = new Set(['/', '/shop'])

export function canMeasure(location, preferences) {
  return (
    location.origin === origin &&
    publicPaths.has(location.pathname) &&
    preferences.doNotTrack !== '1' &&
    preferences.globalPrivacyControl !== true
  )
}

// Only report the two public pages, never URL parameters, fragment IDs or custom events.
export function publicPageEvent(event) {
  if (!['pageview', 'vital'].includes(event.type) || !event.url) return null
  try {
    const url = new URL(event.url, origin)
    if (url.origin !== origin || !publicPaths.has(url.pathname)) return null
    return { ...event, url: origin + url.pathname }
  } catch {
    return null
  }
}
