const controls = {
  close: { label: 'Close gallery', path: 'M6 6l12 12M6 18 18 6' },
  previous: { label: 'Previous image', path: 'M15 5l-7 7 7 7' },
  next: { label: 'Next image', path: 'M9 5l7 7-7 7' },
}

const GalleryControl = ({ action, onClick, label }) => {
  const control = controls[action]
  return (
    <button
      type="button"
      data-gallery-close={action === 'close' || undefined}
      aria-label={label || control.label}
      onClick={onClick}
      className={`wt-control gallery-control gallery-control--${action}`}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={control.path} />
      </svg>
    </button>
  )
}

export default GalleryControl
