import { useSyncExternalStore } from 'react'

const motionQuery = globalThis.window?.matchMedia('(prefers-reduced-motion: reduce)')
const connection =
  globalThis.navigator?.connection ||
  globalThis.navigator?.mozConnection ||
  globalThis.navigator?.webkitConnection

const subscribe = (onChange) => {
  motionQuery.addEventListener('change', onChange)
  connection?.addEventListener?.('change', onChange)
  return () => {
    motionQuery.removeEventListener('change', onChange)
    connection?.removeEventListener?.('change', onChange)
  }
}

const getSnapshot = () =>
  motionQuery.matches ||
  Boolean(connection?.saveData) ||
  ['slow-2g', '2g', '3g'].includes(connection?.effectiveType) ||
  (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) ||
  (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2)

const useReducedEffects = () => useSyncExternalStore(subscribe, getSnapshot, () => false)

export default useReducedEffects
