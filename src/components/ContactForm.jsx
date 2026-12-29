import { useEffect, useState, useSyncExternalStore } from 'react'

const initialFormValues = {
  name: '',
  email: '',
  message: '',
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
const DEFAULT_NEWSLETTER_ACCESS_KEY = 'c33f1cf1-691e-462d-b2f8-0d0c9cd51de2'
const INQUIRY_WEB3FORMS_ACCESS_KEY = 'eef31bbf-67da-4210-adcd-5d2be7f62622'

// Keep the existing routing: the configurable Web3Forms key receives signups.
const newsletterAccessKey = (
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || DEFAULT_NEWSLETTER_ACCESS_KEY
).trim()
const useWeb3Forms =
  import.meta.env.VITE_CONTACT_PROVIDER !== 'relay' && Boolean(newsletterAccessKey)
const fallbackEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact'

// A prerendered form can only submit after React attaches its handlers.
const subscribeToHydration = () => () => {}
const clientReady = () => true
const serverReady = () => false

const postForm = async (body) => {
  const headers = { Accept: 'application/json' }
  if (!useWeb3Forms) headers['Content-Type'] = 'application/json'
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch(useWeb3Forms ? WEB3FORMS_ENDPOINT : fallbackEndpoint, {
      method: 'POST',
      headers,
      body: useWeb3Forms ? body : JSON.stringify(body),
      signal: controller.signal,
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || result?.success !== true) {
      throw new Error('Submission not confirmed')
    }
  } catch {
    throw new Error(
      'We couldn’t confirm delivery. Please try again or email hello@wavythought.com.'
    )
  } finally {
    clearTimeout(timeout)
  }
}

const ContactForm = ({ isDark = false, reduceEffects = false }) => {
  const interactive = useSyncExternalStore(subscribeToHydration, clientReady, serverReady)
  const [formValues, setFormValues] = useState(initialFormValues)
  const [status, setStatus] = useState('idle')
  const [feedback, setFeedback] = useState('')
  const [subscribeEmail, setSubscribeEmail] = useState('')
  const [subscribeStatus, setSubscribeStatus] = useState('idle')
  const [subscribeFeedback, setSubscribeFeedback] = useState('')

  useEffect(() => {
    if (window.location.hash !== '#contact') return
    const heading = document.getElementById('contact')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (status !== 'idle') {
      setStatus('idle')
      setFeedback('')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'loading') return
    if (!formValues.name.trim() || !formValues.email.trim() || !formValues.message.trim()) {
      setStatus('error')
      setFeedback('Please complete every field before sending your note.')
      return
    }

    setStatus('loading')
    setFeedback('Sending your message...')

    try {
      await postForm(useWeb3Forms ? inquiryPayload() : formValues)
      setStatus('success')
      setFeedback('Thank you for the wave! We will respond shortly.')
      setFormValues(initialFormValues)
    } catch (error) {
      setStatus('error')
      setFeedback(error.message || 'Unable to send your message right now. Please try again soon.')
    }
  }

  const inquiryPayload = () => {
    const payload = new FormData()
    payload.append('access_key', INQUIRY_WEB3FORMS_ACCESS_KEY)
    payload.append('apikey', INQUIRY_WEB3FORMS_ACCESS_KEY)
    payload.append('from_name', 'WavyThought Website')
    payload.append('subject', `New inquiry from ${formValues.name}`)
    payload.append('reply_to', formValues.email)
    payload.append('name', formValues.name)
    payload.append('email', formValues.email)
    payload.append('message', formValues.message)

    return payload
  }

  const handleSubscribeChange = (event) => {
    setSubscribeEmail(event.target.value)
    if (subscribeStatus !== 'idle') {
      setSubscribeStatus('idle')
      setSubscribeFeedback('')
    }
  }

  const handleSubscribeSubmit = async (event) => {
    event.preventDefault()
    if (subscribeStatus === 'loading') return
    if (!subscribeEmail.trim()) {
      setSubscribeStatus('error')
      setSubscribeFeedback('Please enter an email to subscribe.')
      return
    }

    setSubscribeStatus('loading')
    setSubscribeFeedback('Adding you to the wave list...')
    try {
      await postForm(
        useWeb3Forms
          ? newsletterPayload()
          : { email: subscribeEmail, subscribe: true, newsletterOnly: true }
      )
      setSubscribeStatus('success')
      setSubscribeFeedback('Thanks! We received your signup request.')
      setSubscribeEmail('')
    } catch (error) {
      setSubscribeStatus('error')
      setSubscribeFeedback(
        error.message || 'Unable to add you right now. Please try again shortly.'
      )
    }
  }

  const newsletterPayload = () => {
    const payload = new FormData()
    payload.append('access_key', newsletterAccessKey)
    payload.append('apikey', newsletterAccessKey)
    payload.append('from_name', 'WavyThought Newsletter')
    payload.append('subject', 'Newsletter opt-in')
    payload.append('reply_to', subscribeEmail)
    payload.append('email', subscribeEmail)
    payload.append('subscribe', 'Newsletter signup only')

    return payload
  }

  return (
    <section className="relative px-4 pb-24 pt-20">
      {!reduceEffects && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 top-6 hidden h-72 w-72 -rotate-[12deg] rounded-[45%_55%_40%_60%] bg-[radial-gradient(circle_at_30%_30%,rgba(255,217,147,0.8),rgba(255,153,215,0.5),rgba(255,217,147,0))] blur-[70px] sm:block" />
          <div className="absolute left-6 top-1/3 hidden h-64 w-64 rotate-[18deg] rounded-[60%_40%_45%_55%] bg-[radial-gradient(circle_at_40%_30%,rgba(255,140,201,0.85),rgba(255,209,152,0.5),rgba(255,140,201,0))] blur-[75px] md:block" />
          <div className="absolute right-0 top-10 hidden h-72 w-60 rotate-[20deg] rounded-[55%_45%_60%_40%] bg-[radial-gradient(circle_at_60%_30%,rgba(255,111,201,0.85),rgba(255,168,122,0.5),rgba(255,111,201,0))] blur-[90px] sm:block" />
          <div className="absolute left-10 bottom-2 hidden h-80 w-72 -rotate-[25deg] rounded-[55%_45%_50%_50%] bg-[radial-gradient(circle_at_30%_70%,rgba(255,174,88,0.7),rgba(255,111,201,0.35),rgba(255,174,88,0))] blur-[85px] sm:block" />
          <div className="absolute right-6 bottom-4 h-72 w-68 rotate-[18deg] rounded-[40%_60%_55%_45%] bg-[radial-gradient(circle_at_60%_40%,rgba(199,138,255,0.7),rgba(255,193,121,0.4),rgba(199,138,255,0))] blur-[85px]" />
        </div>
      )}
      <div className={`mx-auto max-w-3xl text-center ${isDark ? 'text-white' : 'text-[#1b1a1e]'}`}>
        <h2 id="contact" tabIndex={-1} className="section-heading scroll-mt-24">
          Get in touch
        </h2>
        <p className={`mt-3 text-base ${isDark ? 'text-white/75' : 'text-[#5c5a60]'}`}>
          Custom projects, inquiries, and any other wavy thoughts or ideas are welcome.
        </p>
      </div>

      <div className="relative mx-auto mt-6 max-w-[44rem] px-3 sm:px-8">
        <div className="pointer-events-none absolute left-0 top-12 hidden w-64 -translate-x-[35%] sm:block lg:-translate-x-[45%]">
          <img
            src="/previews/smile-480.webp"
            width="1314"
            height="1308"
            loading="lazy"
            decoding="async"
            alt=""
            className="w-full rotate-[-20deg]"
          />
        </div>
        <form
          method="post"
          aria-labelledby="contact"
          onSubmit={handleSubmit}
          aria-busy={status === 'loading'}
          className={`relative overflow-hidden rounded-[48px] border border-white/70 p-[1.5px] sm:ml-12 sm:mr-4 ${
            reduceEffects
              ? 'shadow-none'
              : 'shadow-[0_20px_60px_rgba(31,27,31,0.25)] sm:shadow-[0_45px_120px_rgba(31,27,31,0.25)]'
          } ${
            isDark
              ? 'bg-gradient-to-br from-[#292734] via-[#28243a] to-[#1b1a20]'
              : 'bg-gradient-to-br from-[#ffe48f] via-[#ffb4f3] to-[#c179ff]'
          }`}
        >
          <div
            className={`m-3 rounded-[36px] p-8 sm:m-4 sm:p-12 ${
              isDark ? 'bg-white/5' : 'bg-gradient-to-b from-white/75 via-white/65 to-white/45'
            } ${
              reduceEffects
                ? ''
                : 'backdrop-blur-[2px] shadow-[0_6px_28px_rgba(0,0,0,0.15)] sm:shadow-[0_10px_45px_rgba(0,0,0,0.15)]'
            }`}
          >
            <div className="flex flex-col gap-6">
              {[
                { id: 'name', label: 'Name', type: 'text', placeholder: 'Name' },
                { id: 'email', label: 'Email', type: 'email', placeholder: 'Email' },
              ].map((field) => (
                <label
                  key={field.id}
                  className={`text-left text-sm font-semibold ${
                    isDark ? 'text-white/80' : 'text-[#544460]'
                  }`}
                >
                  {field.label}
                  <input
                    id={field.id}
                    name={field.id}
                    type={field.type}
                    autoComplete={field.id}
                    aria-describedby="contact-feedback"
                    placeholder={field.placeholder}
                    value={formValues[field.id]}
                    disabled={!interactive}
                    readOnly={status === 'loading'}
                    onChange={handleChange}
                    className={`mt-2 w-full rounded-[28px] border border-white/60 px-6 py-3 text-base transition focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-focus)] ${
                      reduceEffects ? '' : 'shadow-[0_10px_35px_rgba(255,120,210,0.18)]'
                    } ${
                      isDark
                        ? 'bg-white/10 text-white placeholder:text-white/60'
                        : 'bg-white/70 text-[#1f1b1f] placeholder:text-[#705b7b]'
                    }`}
                    required
                  />
                </label>
              ))}
              <label
                className={`text-left text-sm font-semibold ${
                  isDark ? 'text-white/80' : 'text-[#544460]'
                }`}
              >
                What are your wavy thoughts?
                <textarea
                  id="message"
                  name="message"
                  aria-describedby="contact-feedback"
                  rows={5}
                  placeholder="Share your idea here"
                  value={formValues.message}
                  disabled={!interactive}
                  readOnly={status === 'loading'}
                  onChange={handleChange}
                  className={`mt-2 w-full rounded-[28px] border border-white/60 px-6 py-3 text-base transition focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-focus)] ${
                    reduceEffects ? '' : 'shadow-[0_10px_35px_rgba(255,120,210,0.18)]'
                  } ${
                    isDark
                      ? 'bg-white/10 text-white placeholder:text-white/60'
                      : 'bg-white/60 text-[#1f1b1f] placeholder:text-[#705b7b]'
                  }`}
                  required
                />
              </label>
            </div>
            <div className="mt-8 space-y-3">
              <button
                type="submit"
                disabled={!interactive || status === 'loading'}
                className={`w-full rounded-full border border-white/60 bg-gradient-to-r from-[#ffd15f] via-[#ff7bd5] to-[#bc7aff] px-6 py-4 text-base font-semibold uppercase tracking-[0.4em] text-[#1f1b1f] transition hover:translate-y-[1px] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 ${
                  reduceEffects ? '' : 'shadow-[0_25px_60px_rgba(255,126,209,0.45)]'
                }`}
              >
                {status === 'loading' ? 'Sending...' : 'Send'}
              </button>
              <p
                id="contact-feedback"
                role={status === 'error' ? 'alert' : 'status'}
                className={`text-center text-sm ${isDark ? 'text-white/70' : 'text-[#544460]'}`}
              >
                {interactive ? (
                  feedback ||
                  'We usually reply within one business day. Thanks for sharing your wavy thoughts.'
                ) : (
                  <a className="underline" href="mailto:hello@wavythought.com">
                    Email hello@wavythought.com
                  </a>
                )}
              </p>
            </div>
          </div>
        </form>
      </div>
      <div className="relative mx-auto mt-10 max-w-[44rem] px-3 sm:px-8">
        <div className="relative sm:ml-12 sm:mr-4">
          <div
            className={`pointer-events-none absolute inset-0 rounded-[48px] ${
              reduceEffects
                ? 'hidden'
                : 'shadow-[0_20px_60px_rgba(31,27,31,0.25)] sm:shadow-[0_45px_120px_rgba(31,27,31,0.25)]'
            } z-0`}
            aria-hidden
          />
          <img
            src="/previews/smile-480.webp"
            width="1314"
            height="1308"
            loading="lazy"
            decoding="async"
            alt=""
            role="presentation"
            className="pointer-events-none absolute left-4 -bottom-[121px] h-auto w-36 -translate-x-4 rotate-[-12deg] opacity-85 sm:hidden z-10"
          />
          <div
            className={`relative z-20 rounded-[48px] border border-white/70 p-[1.5px] ${
              isDark
                ? 'bg-gradient-to-br from-[#292734] via-[#28243a] to-[#1b1a20]'
                : 'bg-gradient-to-br from-[#ffe48f] via-[#ffb4f3] to-[#c179ff]'
            }`}
          >
            <form
              method="post"
              aria-labelledby="newsletter-heading"
              onSubmit={handleSubscribeSubmit}
              aria-busy={subscribeStatus === 'loading'}
              className={`m-3 flex flex-col gap-4 rounded-[36px] px-6 py-6 text-center ${
                isDark
                  ? 'bg-white/5 text-white'
                  : 'bg-gradient-to-b from-white/80 via-white/70 to-white/55'
              } ${
                reduceEffects
                  ? ''
                  : 'backdrop-blur-[2px] shadow-[0_8px_30px_rgba(0,0,0,0.15)] sm:shadow-[0_15px_45px_rgba(0,0,0,0.15)]'
              }`}
            >
              <p
                id="newsletter-heading"
                className="text-sm font-semibold uppercase tracking-[0.25em]"
              >
                Sign up for email list
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                <input
                  type="email"
                  name="newsletter"
                  aria-label="Newsletter email"
                  aria-describedby={subscribeFeedback ? 'newsletter-feedback' : undefined}
                  autoComplete="email"
                  value={subscribeEmail}
                  disabled={!interactive}
                  readOnly={subscribeStatus === 'loading'}
                  onChange={handleSubscribeChange}
                  placeholder="Email"
                  className={`w-full rounded-[28px] border border-white/60 px-6 py-3 text-base transition focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--site-focus)] sm:max-w-md ${
                    reduceEffects ? '' : 'shadow-[0_10px_35px_rgba(255,120,210,0.18)]'
                  } ${
                    isDark
                      ? 'bg-white/10 text-white placeholder:text-white/60'
                      : 'bg-white/80 text-[#1f1b1f] placeholder:text-[#705b7b]'
                  }`}
                  required
                />
                <button
                  type="submit"
                  disabled={!interactive || subscribeStatus === 'loading'}
                  className={`rounded-full border border-white/60 bg-gradient-to-r from-[#ffd15f] via-[#ff7bd5] to-[#bc7aff] px-8 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-[#1f1b1f] transition hover:translate-y-[1px] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70 ${
                    reduceEffects ? '' : 'shadow-[0_20px_50px_rgba(255,126,209,0.35)]'
                  }`}
                >
                  {subscribeStatus === 'loading' ? 'Sending…' : 'Send'}
                </button>
              </div>
            </form>
            {subscribeFeedback && (
              <p
                id="newsletter-feedback"
                role={subscribeStatus === 'error' ? 'alert' : 'status'}
                className={`px-6 pb-5 text-center text-xs ${
                  isDark ? 'text-white/70' : 'text-[#544460]'
                }`}
              >
                {subscribeFeedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactForm
