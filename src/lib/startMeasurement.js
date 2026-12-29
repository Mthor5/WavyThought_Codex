import { inject } from '@vercel/analytics'
import { injectSpeedInsights } from '@vercel/speed-insights'
import { publicPageEvent } from './measurement'

inject({ beforeSend: publicPageEvent })
injectSpeedInsights({ beforeSend: publicPageEvent, route: window.location.pathname })
