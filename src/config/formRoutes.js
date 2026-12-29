const CONTACT_PAGE_KEY = 'c33f1cf1-691e-462d-b2f8-0d0c9cd51de2'
const EMAIL_SIGNUP_KEY = 'eef31bbf-67da-4210-adcd-5d2be7f62622'

// The original shared setting identifies the Web3Forms contact page.
export const formRoutes = (env) => ({
  inquiryKey: env.VITE_WEB3FORMS_ACCESS_KEY?.trim() || CONTACT_PAGE_KEY,
  newsletterKey: env.VITE_WEB3FORMS_NEWSLETTER_KEY?.trim() || EMAIL_SIGNUP_KEY,
  relayEndpoint:
    env.VITE_CONTACT_PROVIDER === 'relay' ? env.VITE_CONTACT_ENDPOINT || '/api/contact' : undefined,
})
