import { EmailIcon, InstagramIcon } from './SiteIcons'

const SocialLinks = ({ mobile = false }) => (
  <div className={`flex items-center justify-center ${mobile ? 'gap-5 tracking-normal' : 'gap-8'}`}>
    <a
      href="https://www.instagram.com/wavythought/"
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center justify-center transition hover:text-[#ff7bd5]"
      aria-label="Open Instagram"
    >
      <InstagramIcon className={mobile ? 'h-10 w-10' : 'h-12 w-12'} />
    </a>
    <a
      href="mailto:hello@wavythought.com"
      className="inline-flex items-center justify-center transition hover:text-[#ff7bd5]"
      aria-label="Send an email"
    >
      <EmailIcon className={mobile ? 'h-10 w-10' : 'h-12 w-12'} />
    </a>
  </div>
)

const SiteFooter = ({ isDark }) => {
  const iconColor = isDark ? 'text-white' : 'text-[#c6a7d9]'

  return (
    <>
      <div
        className={`hidden flex-col items-center gap-4 px-6 text-base sm:mt-12 sm:flex ${iconColor}`}
      >
        <SocialLinks />
      </div>
      <footer className={`px-6 pb-16 pt-12 text-xs ${isDark ? 'text-white/70' : 'text-[#3c3c3c]'}`}>
        <div className="mx-auto flex max-w-5xl flex-col gap-8 text-center uppercase tracking-[0.35em] sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:text-left">
          <div className={`sm:hidden ${iconColor}`}>
            <SocialLinks mobile />
          </div>
          <p>&copy; 2025 WAVYTHOUGHT LLC. ALL RIGHTS RESERVED.</p>
          <div className={`text-center ${isDark ? 'text-white' : 'text-[#1f1b1f]'} sm:text-right`}>
            <p>Stop by and give us a wave</p>
            <p
              className={`mt-2 [overflow-wrap:anywhere] max-sm:tracking-[0.12em] ${isDark ? 'text-white/80' : 'text-[#3c3c3c]'}`}
            >
              <a
                href="https://www.instagram.com/wavythought/"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-dotted underline-offset-4 transition hover:text-[#ff7bd5]"
              >
                Instagram
              </a>{' '}
              |{' '}
              <a
                href="mailto:hello@wavythought.com"
                className="underline decoration-dotted underline-offset-4 transition hover:text-[#ff7bd5]"
              >
                Hello@wavythought.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default SiteFooter
