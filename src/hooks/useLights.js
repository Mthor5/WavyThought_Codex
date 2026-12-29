import { createContext, useContext, useEffect, useSyncExternalStore } from 'react'

export const LightsContext = createContext(null)

const themeKey = 'wavythought-theme'
const scheme = globalThis.window?.matchMedia('(prefers-color-scheme: dark)')
let memoryTheme

const readTheme = () => {
  if (memoryTheme !== undefined) return memoryTheme
  try {
    const saved = window.localStorage.getItem(themeKey)
    if (saved === 'dark' || saved === 'light') return saved === 'dark'
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return scheme.matches
}

const subscribe = (sync) => {
  scheme.addEventListener('change', sync)
  window.addEventListener('storage', sync)
  window.addEventListener(themeKey, sync)
  return () => {
    scheme.removeEventListener('change', sync)
    window.removeEventListener('storage', sync)
    window.removeEventListener(themeKey, sync)
  }
}

export const useSiteLights = () => {
  // Match the static page until browser preferences are available.
  const lightsOff = useSyncExternalStore(subscribe, readTheme, () => false)

  useEffect(() => {
    document.body.classList.toggle('lights-off', lightsOff)
    return () => document.body.classList.remove('lights-off')
  }, [lightsOff])

  const toggleLights = () => {
    try {
      window.localStorage.setItem(themeKey, lightsOff ? 'light' : 'dark')
      memoryTheme = undefined
    } catch {
      // The switch still works for this page.
      memoryTheme = !lightsOff
    }
    // Native storage events only fire in other tabs.
    window.dispatchEvent(new Event(themeKey))
  }

  return { lightsOff, toggleLights }
}

export default function useLights() {
  return useContext(LightsContext)
}
