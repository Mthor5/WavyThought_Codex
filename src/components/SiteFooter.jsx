import { EmailIcon, InstagramIcon } from './SiteIcons'
import ScrollToTop from './ScrollToTop'

const SiteFooter = () => (
  <footer className="wt-footer wt-container">
    <p>
      © <span suppressHydrationWarning>{new Date().getFullYear()}</span> WavyThought LLC. All rights
      reserved.
    </p>
    <div className="wt-social">
      <p className="wt-label">Stop by and give us a wave</p>
      <a href="https://www.instagram.com/wavythought/" target="_blank" rel="noreferrer">
        <InstagramIcon className="h-5 w-5" />
        Instagram
      </a>
      <a href="mailto:hello@wavythought.com">
        <EmailIcon className="h-5 w-5" />
        hello@wavythought.com
      </a>
    </div>
    <ScrollToTop />
  </footer>
)

export default SiteFooter
