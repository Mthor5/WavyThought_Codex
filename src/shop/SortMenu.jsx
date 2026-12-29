import { useEffect, useRef, useState } from 'react'

const sortOptions = [
  { value: 'relevant', label: 'Most Relevant' },
  { value: 'price-low-high', label: 'Price: Low to High' },
  { value: 'price-high-low', label: 'Price: High to Low' },
]

const SortMenu = ({ value, onChange, isDark }) => {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)
  const currentLabel =
    sortOptions.find((option) => option.value === value)?.label || 'Most Relevant'

  useEffect(() => {
    if (!open) return undefined
    const handlePointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const chooseSort = (nextValue) => {
    onChange(nextValue)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div
      className="relative"
      ref={menuRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          setOpen(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={`Sort, sorted by ${currentLabel}`}
        aria-expanded={open}
        aria-controls={open ? 'sort-menu' : undefined}
        className="wt-control wt-label px-4"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <path d="M2 5h16M2 10h10M2 15h5" />
        </svg>
        Sort
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          id="sort-menu"
          role="group"
          aria-label="Sort options"
          className={`absolute right-0 top-full z-30 mt-2 w-56 max-w-[calc(100vw-2*var(--gutter))] rounded-[var(--media-radius)] border border-[color:var(--line)] p-2 text-left text-[color:var(--ink)] shadow-xl ${isDark ? 'bg-[#292730]' : 'bg-white'}`}
        >
          <p className="wt-label px-3 py-2 text-[color:var(--muted)]">Sort by</p>
          {sortOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={option.value === value}
              onClick={() => chooseSort(option.value)}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-[var(--hover)] aria-pressed:bg-[var(--hover)] aria-pressed:font-bold"
            >
              {option.label}
              {option.value === value && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m3 10 5 5 9-10" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SortMenu
