import { EmailIcon, InstagramIcon } from './SiteIcons'
import ScrollToTop from './ScrollToTop'

const SiteFooter = () => (
  <footer className="wt-footer wt-container">
    <div className="wt-social">
      <a
        className="wt-control"
        href="https://www.instagram.com/wavythought/"
        target="_blank"
        rel="noreferrer"
        aria-label="Instagram"
        title="Instagram"
      >
        <InstagramIcon className="h-8 w-8" />
      </a>
      <a
        className="wt-control"
        href="mailto:hello@wavythought.com"
        aria-label="Email hello@wavythought.com"
        title="hello@wavythought.com"
      >
        <EmailIcon className="h-8 w-8" />
      </a>
    </div>
    <p className="wt-label">Stop by and give us a wave</p>
    <p>
      © <span suppressHydrationWarning>{new Date().getFullYear()}</span> WavyThought LLC. All rights
      reserved.
    </p>
    <ScrollToTop />
  </footer>
)

export default SiteFooter
