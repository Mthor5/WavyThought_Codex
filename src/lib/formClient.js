const web3FormsEndpoint = 'https://api.web3forms.com/submit'

const normalizeEmail = (value) => {
  const email = value.trim()
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(email)) {
    throw new Error('Please enter a valid email address.')
  }
  return email
}

export const createFormClient = ({ inquiryKey, newsletterKey, relayEndpoint }, request = fetch) => {
  const send = async (fields, key, metadata, relayFields) => {
    const headers = { Accept: 'application/json' }
    let body
    if (relayEndpoint) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify({ ...fields, ...relayFields })
    } else {
      body = new FormData()
      body.append('access_key', key)
      body.append('apikey', key)
      body.append('reply_to', fields.email)
      for (const [field, value] of Object.entries({ ...fields, ...metadata })) {
        body.append(field, value)
      }
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    try {
      const response = await request(relayEndpoint || web3FormsEndpoint, {
        method: 'POST',
        headers,
        body,
        signal: controller.signal,
      })
      if (!response.ok || (await response.json())?.success !== true) {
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

  return {
    async sendInquiry(values) {
      const name = values.name.trim()
      const message = values.message.trim()
      if (!name || /[\r\n]/.test(name) || !message || !values.email.trim()) {
        throw new Error('Please complete every field before sending your note.')
      }
      return send({ name, message, email: normalizeEmail(values.email) }, inquiryKey, {
        from_name: 'WavyThought Website',
        subject: `New inquiry from ${name}`,
      })
    },
    async subscribe(value) {
      if (!value.trim()) throw new Error('Please enter an email to subscribe.')
      return send(
        { email: normalizeEmail(value) },
        newsletterKey,
        {
          from_name: 'WavyThought Newsletter',
          subject: 'Newsletter opt-in',
          subscribe: 'Newsletter signup only',
        },
        { subscribe: true, newsletterOnly: true }
      )
    },
  }
}
