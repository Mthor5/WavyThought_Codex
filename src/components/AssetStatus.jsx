const AssetStatus = ({ isDark = false, children, error = false, onRetry, retryTabIndex = 0 }) => (
  <div
    className={`site-status flex h-full w-full flex-col items-center justify-center gap-4 px-4 text-center ${isDark ? 'text-white/80' : 'text-[#1f1b1f]'}`}
    role={error ? 'alert' : 'status'}
  >
    <div>{children || (error ? 'This preview could not load.' : 'Loading preview…')}</div>
    {onRetry && (
      <button
        type="button"
        tabIndex={retryTabIndex}
        onClick={(event) => {
          const closeButton = event.currentTarget
            .closest('dialog')
            ?.querySelector('[data-gallery-close]')
          closeButton?.focus({ preventScroll: true })
          onRetry(event)
        }}
        className={`site-control rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${isDark ? 'border-white/40 hover:bg-white/15' : 'border-[#1f1b1f]/30 hover:bg-white/90'}`}
      >
        Try again
      </button>
    )}
  </div>
)

export default AssetStatus
