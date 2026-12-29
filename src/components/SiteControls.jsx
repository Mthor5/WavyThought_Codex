import { AccountIcon } from './SiteIcons'

const Announcement = ({ shop, paused, onPause, reduceEffects }) => {
  const message = shop
    ? 'Limited experiments and texture studies. Custom project requests are open.'
    : 'New work and limited drops coming soon. Custom project requests are open.'
  const action = paused ? 'Play' : 'Pause'
  return (
    <div className="wt-announcement wt-label" data-static={paused || reduceEffects}>
      <a href={shop ? '/#contact' : '#contact'}>
        {[0, 1].map((track) => (
          <span key={track} className="wt-ticker" aria-hidden={track !== 0}>
            {[0, 1].map((index) => (
              <span key={index} aria-hidden={index !== 0}>
                <span aria-hidden="true" className="wt-spark">
                  ✳
                </span>
                {message}
              </span>
            ))}
          </span>
        ))}
      </a>
      {!reduceEffects && (
        <button
          type="button"
          aria-label={action + (shop ? ' banner' : ' banner and work carousel')}
          onClick={onPause}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d={paused ? 'M4 2L14 8L4 14Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'} />
          </svg>
        </button>
      )}
    </div>
  )
}

const SiteControls = ({ isDark, onToggleLights, shop = false, ...announcement }) => (
  <header>
    <Announcement shop={shop} {...announcement} />
    <nav className="wt-nav wt-container wt-label" aria-label="Main">
      <div className="wt-links">
        <a href="/" aria-current={!shop ? 'page' : undefined}>
          Home
        </a>
        <a href="/shop" aria-current={shop ? 'page' : undefined}>
          Shop
        </a>
        <a href={shop ? '/#work' : '#work'}>Work</a>
        <a href={shop ? '/#contact' : '#contact'}>Contact</a>
      </div>
      <div className="wt-actions">
        <a
          href="https://shopify.com/68010213455/account"
          className="wt-control w-11"
          aria-label="Customer account"
        >
          <AccountIcon />
        </a>
        <button
          type="button"
          aria-label={isDark ? 'Turn lights on' : 'Turn lights off'}
          onClick={onToggleLights}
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
            {isDark ? (
              <>
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
              </>
            ) : (
              <path d="M21 13.6A9.6 9.6 0 0 1 10.4 3a9.1 9.1 0 1 0 10.6 10.6Z" />
            )}
          </svg>
          <span>{isDark ? 'Lights On' : 'Lights Off'}</span>
        </button>
      </div>
    </nav>
  </header>
)

export default SiteControls
