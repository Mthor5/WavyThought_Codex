import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { formRoutes } from '../config/formRoutes.js'
import { createFormClient } from './formClient.js'

const keys = { inquiryKey: 'contact-route', newsletterKey: 'list-route' }
const contact = { name: 'Ada', email: 'ada@example.test', message: 'First line\nSecond line' }

function captureSubmissions(options) {
  const calls = []
  const client = createFormClient({ ...keys, ...options }, async (url, init) => {
    calls.push({ url, ...init })
    return Response.json({ success: true })
  })
  return { ...client, calls }
}

test('the two verified Web3Forms inboxes receive their own submission type', async () => {
  // Fingerprints correspond to Wavythought contact page and Email sign up, respectively.
  const { sendInquiry, subscribe, calls } = captureSubmissions(formRoutes({}))
  await sendInquiry(contact)
  await subscribe(contact.email)
  const routes = calls.map(({ body }) =>
    createHash('sha256').update(body.get('access_key')).digest('hex').slice(0, 12)
  )
  assert.deepEqual(routes, ['31a13376e9b2', '6dcfcb2cbc7e'])
  assert.deepEqual(
    formRoutes({ VITE_WEB3FORMS_ACCESS_KEY: ' contact ', VITE_WEB3FORMS_NEWSLETTER_KEY: ' list ' }),
    { inquiryKey: 'contact', newsletterKey: 'list', relayEndpoint: undefined }
  )
})

test('inquiries and newsletter signups go to separate Web3Forms destinations', async () => {
  const { sendInquiry, subscribe, calls } = captureSubmissions()
  await sendInquiry({ ...contact, name: ' Ada ', subscribe: true })
  await subscribe(' reader@example.test ')
  assert.equal(calls.length, 2)
  for (const call of calls) {
    assert.equal(call.method, 'POST')
    assert.equal(call.url, 'https://api.web3forms.com/submit')
    assert.ok(call.body instanceof FormData)
    assert.equal(call.headers['Content-Type'], undefined)
  }
  assert.deepEqual(Object.fromEntries(calls[0].body), {
    ...contact,
    access_key: keys.inquiryKey,
    apikey: keys.inquiryKey,
    from_name: 'WavyThought Website',
    subject: 'New inquiry from Ada',
    reply_to: contact.email,
  })
  assert.deepEqual(Object.fromEntries(calls[1].body), {
    access_key: keys.newsletterKey,
    apikey: keys.newsletterKey,
    email: 'reader@example.test',
    reply_to: 'reader@example.test',
    from_name: 'WavyThought Newsletter',
    subject: 'Newsletter opt-in',
    subscribe: 'Newsletter signup only',
  })
})

test('the optional relay receives only the expected JSON fields', async () => {
  const { sendInquiry, subscribe, calls } = captureSubmissions({ relayEndpoint: '/api/contact' })
  await sendInquiry(contact)
  await subscribe(contact.email)
  for (const call of calls) {
    assert.equal(call.url, '/api/contact')
    assert.equal(call.headers['Content-Type'], 'application/json')
  }
  assert.deepEqual(JSON.parse(calls[0].body), contact)
  assert.deepEqual(JSON.parse(calls[1].body), {
    email: contact.email,
    newsletterOnly: true,
    subscribe: true,
  })
})

test('empty fields, invalid addresses and multiline names do not submit', async () => {
  const { sendInquiry, subscribe, calls } = captureSubmissions()
  for (const email of ['  ', 'not-an-address', 'a@b.test,c@d.test', 'a@b.test\ncc:foo']) {
    await assert.rejects(subscribe(email))
    await assert.rejects(sendInquiry({ ...contact, email }))
  }
  for (const invalid of [{ message: '  ' }, { name: '   ' }, { name: 'Ada\nBcc: test' }]) {
    await assert.rejects(sendInquiry({ ...contact, ...invalid }))
  }
  assert.equal(calls.length, 0)
})

test('no success without both an HTTP success and positive provider confirmation', async () => {
  for (const request of [
    async () => Response.json({ success: false }),
    async () => Response.json({ success: true }, { status: 500 }),
    async () => new Response('<html>Unexpected fallback</html>'),
    async () => {
      throw new Error('Offline')
    },
  ]) {
    const { sendInquiry } = createFormClient(keys, request)
    await assert.rejects(sendInquiry(contact), /couldn’t confirm delivery/)
  }
})

test('a stalled submission times out without sending a second copy', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const request = t.mock.fn(
    (_, { signal }) =>
      new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  )
  const { subscribe } = createFormClient(keys, request)
  const pending = subscribe(contact.email)
  t.mock.timers.tick(30000)
  await assert.rejects(pending, /couldn’t confirm delivery/)
  assert.equal(request.mock.callCount(), 1)
})
