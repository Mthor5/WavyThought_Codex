import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const scrollLocks = new WeakMap()

const lockBodyScroll = (body) => {
  let lock = scrollLocks.get(body)
  if (!lock) {
    lock = {
      count: 0,
      overflow: body.style.overflow,
      hadModalClass: body.classList.contains('modal-open'),
    }
    scrollLocks.set(body, lock)
    body.style.overflow = 'hidden'
    body.classList.add('modal-open')
  }
  lock.count += 1
  return () => {
    lock.count -= 1
    if (lock.count > 0) return
    body.style.overflow = lock.overflow
    if (!lock.hadModalClass) body.classList.remove('modal-open')
    scrollLocks.delete(body)
  }
}

const GalleryDialog = ({ open, onClose, labelledBy, children, className = '', isDark = false }) => {
  const dialogRef = useRef(null)
  const backdropPointerRef = useRef(false)
  const closingRef = useRef(false)

  useLayoutEffect(() => {
    if (!open) return undefined
    const dialog = dialogRef.current
    if (!dialog) return undefined
    const trigger = document.activeElement
    const releaseScroll = lockBodyScroll(document.body)
    closingRef.current = false
    dialog.showModal()
    dialog.querySelector('[data-gallery-close]')?.focus({ preventScroll: true })

    return () => {
      closingRef.current = true
      if (dialog.open) dialog.close()
      releaseScroll()
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true })
      }
    }
  }, [open])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className={`fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent px-3 py-10 text-inherit open:flex open:items-center open:justify-center sm:px-4 backdrop:backdrop-blur-sm ${
        isDark ? 'backdrop:bg-[#050308]/65' : 'backdrop:bg-white/40'
      }`}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
      onClose={(event) => {
        event.stopPropagation()
        if (!event.currentTarget.open && !closingRef.current) onClose()
      }}
      onKeyDown={(event) => {
        const dialog = event.currentTarget
        if (event.target.closest('dialog') !== dialog) return
        if (event.key === 'Escape') {
          event.stopPropagation()
          return
        }
        if (event.key !== 'Tab') return
        const controls = Array.from(
          dialog.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]'
          )
        ).filter(
          (element) =>
            element.closest('dialog') === dialog &&
            !element.closest('[inert]') &&
            !element.matches(':disabled') &&
            element.tabIndex >= 0 &&
            element.getClientRects().length > 0 &&
            getComputedStyle(element).visibility !== 'hidden'
        )
        const first = controls[0]
        const last = controls[controls.length - 1]
        const active = document.activeElement
        if (!first) {
          event.preventDefault()
          event.stopPropagation()
          dialog.focus({ preventScroll: true })
        } else if (event.shiftKey && (active === first || !controls.includes(active))) {
          event.preventDefault()
          event.stopPropagation()
          last.focus()
        } else if (!event.shiftKey && (active === last || !controls.includes(active))) {
          event.preventDefault()
          event.stopPropagation()
          first.focus()
        }
      }}
      onPointerDown={(event) => {
        backdropPointerRef.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && backdropPointerRef.current) onClose()
        backdropPointerRef.current = false
      }}
    >
      <div className={`relative min-h-0 max-h-full ${className}`}>{children}</div>
    </dialog>,
    document.body
  )
}

export default GalleryDialog
