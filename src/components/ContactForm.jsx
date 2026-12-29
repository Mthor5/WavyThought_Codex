import { useEffect, useState, useSyncExternalStore } from 'react'
import { formRoutes } from '../config/formRoutes'
import { createFormClient } from '../lib/formClient'

const initialFormValues = {
  name: '',
  email: '',
  message: '',
}

const { sendInquiry, subscribe } = createFormClient(formRoutes(import.meta.env))

// A prerendered form can only submit after React attaches its handlers.
const subscribeToHydration = () => () => {}
const clientReady = () => true
const serverReady = () => false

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

    setStatus('loading')
    setFeedback('Sending your message...')

    try {
      await sendInquiry(formValues)
      setStatus('success')
      setFeedback('Thank you for the wave! We will respond shortly.')
      setFormValues(initialFormValues)
    } catch (error) {
      setStatus('error')
      setFeedback(error.message || 'Unable to send your message right now. Please try again soon.')
    }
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

    setSubscribeStatus('loading')
    setSubscribeFeedback('Adding you to the wave list...')
    try {
      await subscribe(subscribeEmail)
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

  return (
    <section className="wt-section wt-contact" data-reduced={reduceEffects} data-dark={isDark}>
      <header className="mx-auto max-w-3xl text-center">
        <h2 id="contact" tabIndex={-1} className="section-heading scroll-mt-24">
          Get in touch
        </h2>
        <p className="wt-description">
          Custom projects, inquiries, and any other wavy thoughts or ideas are welcome.
        </p>
      </header>

      <div className="wt-contact-forms">
        <form
          method="post"
          aria-labelledby="contact"
          onSubmit={handleSubmit}
          aria-busy={status === 'loading'}
          className="wt-panel wt-contact-panel"
        >
          {[
            { id: 'name', label: 'Name', type: 'text' },
            { id: 'email', label: 'Email', type: 'email' },
          ].map((field) => (
            <label key={field.id} className="wt-contact-label">
              {field.label}
              <input
                id={field.id}
                name={field.id}
                type={field.type}
                autoComplete={field.id}
                aria-describedby="contact-feedback"
                placeholder={field.label}
                value={formValues[field.id]}
                disabled={!interactive}
                readOnly={status === 'loading'}
                onChange={handleChange}
                className="wt-contact-input"
                required
              />
            </label>
          ))}
          <label className="wt-contact-label">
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
              className="wt-contact-input"
              required
            />
          </label>
          <div className="grid gap-3">
            <button
              type="submit"
              disabled={!interactive || status === 'loading'}
              className="wt-button wt-button--primary w-full"
            >
              {status === 'loading' ? 'Sending…' : 'Send message'}
            </button>
            <p
              id="contact-feedback"
              role={status === 'error' ? 'alert' : 'status'}
              className="wt-contact-feedback"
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
        </form>

        <form
          method="post"
          aria-labelledby="newsletter-heading"
          onSubmit={handleSubscribeSubmit}
          aria-busy={subscribeStatus === 'loading'}
          className="wt-panel wt-contact-panel"
        >
          <h3 id="newsletter-heading" className="wt-label text-center">
            Join our email list
          </h3>
          <div className="wt-newsletter-row">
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
              className="wt-contact-input"
              required
            />
            <button
              type="submit"
              disabled={!interactive || subscribeStatus === 'loading'}
              className="wt-button wt-button--primary"
            >
              {subscribeStatus === 'loading' ? 'Signing up…' : 'Sign up'}
            </button>
          </div>
          {subscribeFeedback && (
            <p
              id="newsletter-feedback"
              role={subscribeStatus === 'error' ? 'alert' : 'status'}
              className="wt-contact-feedback"
            >
              {subscribeFeedback}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}

export default ContactForm
