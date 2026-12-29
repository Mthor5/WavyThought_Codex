import useLights from '../hooks/useLights'

const LightsToggle = () => {
  const { lightsOff, toggleLights } = useLights()
  return (
    <button
      type="button"
      aria-label={lightsOff ? 'Turn lights on' : 'Turn lights off'}
      onClick={toggleLights}
      className="wt-control wt-label wt-lights"
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {lightsOff ? (
          <>
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
          </>
        ) : (
          <path d="M21 13.6A9.6 9.6 0 0 1 10.4 3a9.1 9.1 0 1 0 10.6 10.6Z" />
        )}
      </svg>
      <span>{lightsOff ? 'Lights On' : 'Lights Off'}</span>
    </button>
  )
}

export default LightsToggle
