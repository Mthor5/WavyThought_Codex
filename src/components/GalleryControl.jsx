const controls = {
  close: { label: 'Close gallery', symbol: '×' },
  previous: { label: 'Previous image', symbol: '‹' },
  next: { label: 'Next image', symbol: '›' },
}

const GalleryControl = ({ action, onClick, label, isDark = false, className = '' }) => {
  const control = controls[action]
  return (
    <button
      type="button"
      data-gallery-close={action === 'close' || undefined}
      aria-label={label || control.label}
      onClick={onClick}
      className={`site-control items-center justify-center rounded-full border transition ${
        isDark
          ? 'border-white/40 bg-black/30 text-white hover:bg-black/45'
          : 'border-[#1f1b1f]/30 bg-white/70 text-[#1f1b1f] hover:bg-white/90'
      } ${className}`}
    >
      {control.symbol}
    </button>
  )
}

export default GalleryControl
