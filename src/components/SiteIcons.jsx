export const AccountIcon = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 13c2.97 0 5.38-2.41 5.38-5.38S14.97 2.25 12 2.25 6.62 4.66 6.62 7.62 9.03 13 12 13Z" />
    <path d="M3.75 21.75a8.25 8.25 0 0 1 16.5 0" />
  </svg>
)

export const InstagramIcon = ({ className = 'h-12 w-12' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <rect x="2.5" y="2.5" width="19" height="19" rx="6" ry="6" />
    <circle cx="12" cy="12" r="4.8" />
    <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>
)

export const EmailIcon = ({ className = 'h-12 w-12' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
  >
    <rect x="2.8" y="4.2" width="18.4" height="15.6" rx="3" />
    <path d="M3 5.5l8.2 5.8c0.9 0.65 2.3 0.65 3.2 0L22 5.5" />
  </svg>
)

export const ArrowUpIcon = () => (
  <svg
    className="h-5 w-5"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 19V5" />
    <path d="M5 12l7-7 7 7" />
  </svg>
)
