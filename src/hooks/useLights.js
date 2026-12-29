import { useCallback, useEffect, useState } from 'react'

const useLights = ({ bodyClass = 'lights-off', syncBodyClass = true } = {}) => {
  // The first render matches the static page. Then follow the visitor's theme.
  const [lightsOff, setLightsOff] = useState(false)
  useEffect(() => {
    if (!syncBodyClass || typeof document === 'undefined' || !bodyClass) return undefined
    const { body } = document
    if (!body) return undefined
    body.classList.toggle(bodyClass, lightsOff)
    return () => {
      body.classList.remove(bodyClass)
    }
  }, [lightsOff, syncBodyClass, bodyClass])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleColorSchemeChange = (event) => {
      setLightsOff(event.matches)
    }
    handleColorSchemeChange(colorSchemeQuery)
    if (typeof colorSchemeQuery.addEventListener === 'function') {
      colorSchemeQuery.addEventListener('change', handleColorSchemeChange)
      return () => colorSchemeQuery.removeEventListener('change', handleColorSchemeChange)
    }
    colorSchemeQuery.addListener(handleColorSchemeChange)
    return () => {
      colorSchemeQuery.removeListener(handleColorSchemeChange)
    }
  }, [])

  const toggleLights = useCallback(() => {
    setLightsOff((prev) => !prev)
  }, [])

  return {
    lightsOff,
    setLightsOff,
    toggleLights,
  }
}

export default useLights
