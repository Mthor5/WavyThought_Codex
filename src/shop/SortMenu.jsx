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
  const buttonClass = isDark
    ? 'border-transparent bg-white/10 text-white hover:bg-white/20'
    : 'border-transparent bg-white/80 text-[#1f1b1f] shadow-[0_10px_25px_rgba(31,27,31,0.08)] hover:bg-white'
  const panelClass = isDark
    ? 'bg-[#0f0d16]/95 text-white border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.7)]'
    : 'bg-white text-[#1f1b1f] border-[#1f1b1f]/10 shadow-[0_20px_60px_rgba(31,27,31,0.15)]'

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
    <div className="mb-4 flex justify-end">
      <div className="relative" ref={menuRef}>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-label={`Filter, sorted by ${currentLabel}`}
          aria-expanded={open}
          aria-controls="sort-menu"
          className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] transition ${buttonClass}`}
        >
          Filter
        </button>
        {open && (
          <div
            id="sort-menu"
            role="group"
            aria-label="Filter options"
            className={`absolute right-0 top-12 z-30 w-56 origin-top-right rounded-3xl border p-4 text-left text-[0.7rem] uppercase tracking-[0.3em] ${panelClass}`}
          >
            <p className={`text-[0.6rem] ${isDark ? 'text-white/60' : 'text-[#6f5a82]'}`}>
              Sort by
            </p>
            <div className="mt-3 flex flex-col gap-1">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={option.value === value}
                  onClick={() => chooseSort(option.value)}
                  className={`rounded-2xl px-3 py-2 text-left text-[0.65rem] font-semibold tracking-[0.25em] transition ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#f7f2fb]'} ${
                    option.value === value
                      ? isDark
                        ? 'bg-white/15 text-white'
                        : 'bg-[#f4eef9] text-[#1f1b1f]'
                      : isDark
                        ? 'text-white/80'
                        : 'text-[#4b3a53]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SortMenu
