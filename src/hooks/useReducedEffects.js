import { useSyncExternalStore } from 'react'

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection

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
