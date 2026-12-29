import { AccountIcon } from './SiteIcons'

const SiteControls = ({ isDark, onToggleLights, topClassName = 'top-24', homeHref }) => {
  const accountStyle = isDark
    ? 'border-white/60 bg-white/10 text-white hover:bg-white/20 shadow-[0_18px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl'
    : 'border-white/40 bg-white/70 text-[#1f1b1f] hover:bg-white shadow-[0_16px_40px_rgba(31,27,31,0.12)] backdrop-blur-2xl'
  const desktopStyle = isDark
    ? 'border-white/50 bg-white/10 text-white shadow-[0_18px_45px_rgba(0,0,0,0.45)] hover:bg-white/20 backdrop-blur-xl'
    : 'border-white/40 bg-white/70 text-[#1f1b1f] shadow-[0_16px_40px_rgba(31,27,31,0.12)] hover:bg-white backdrop-blur-2xl'
  const mobileStyle = isDark
    ? 'border-white/50 bg-white/10 text-white/80 backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.25)]'
    : 'border-[#1f1b1f]/20 bg-white/40 text-[#1f1b1f] backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.15)]'
  const accountClasses = `site-control rounded-full border p-2.5 text-xs transition hover:-translate-y-0.5 ${accountStyle}`
  const toggleLabel = `Toggle lights (${isDark ? 'turn on' : 'turn off'})`
  const toggleText = isDark ? 'Lights On' : 'Lights Off'

  return (
    <>
      {homeHref && (
        <a
          href={homeHref}
          className={`site-control fixed left-6 ${topClassName} z-50 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] transition ${desktopStyle}`}
        >
          Home
        </a>
      )}
      <div
        className={`fixed right-0 ${topClassName} z-50 hidden items-center gap-3 pl-6 transition-opacity duration-200 sm:flex`}
      >
        <a
          href="https://shopify.com/68010213455/account"
          className={accountClasses}
          aria-label="Customer account"
        >
          <AccountIcon />
        </a>
        <button
          type="button"
          aria-label={toggleLabel}
          aria-pressed={isDark}
          onClick={onToggleLights}
          className={`site-control flex items-center gap-3 rounded-l-full border-y border-l px-5 py-3 text-[0.55rem] font-semibold uppercase tracking-[0.35em] transition ${desktopStyle}`}
        >
          <span className="text-[0.6rem] tracking-[0.45em]">{toggleText}</span>
        </button>
      </div>
      <div
        className={`fixed right-0 ${topClassName} z-50 flex items-center justify-end gap-2 pr-2 sm:hidden`}
      >
        <a
          href="https://shopify.com/68010213455/account"
          className={accountClasses}
          aria-label="Customer account"
        >
          <AccountIcon className="h-4 w-4" />
        </a>
        <button
          type="button"
          aria-label={toggleLabel}
          aria-pressed={isDark}
          onClick={onToggleLights}
          className={`site-control rounded-l-full border border-r-0 py-3 text-[10px] font-semibold uppercase tracking-[0.4em] transition ${mobileStyle} ${homeHref ? 'px-2' : 'px-1 [writing-mode:vertical-rl]'}`}
        >
          {toggleText}
        </button>
      </div>
    </>
  )
}

export default SiteControls
