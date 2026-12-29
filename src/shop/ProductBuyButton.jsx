import { useEffect, useRef, useState } from 'react'
import { mountShopifyProduct } from '../lib/shopifyClient'

const ProductBuyButton = ({ productId, nodeId, isDark = false }) => {
  const hostRef = useRef(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !productId) return undefined
    return mountShopifyProduct(host, productId, (loadError) => {
      console.error('Unable to load Shopify purchase controls', loadError)
      setError(true)
    })
  }, [productId, attempt])

  const retry = () => {
    setError(false)
    setAttempt((previous) => previous + 1)
  }

  return (
    <div className="w-full" aria-live="polite">
      <div
        ref={hostRef}
        id={nodeId}
        className="shopify-buy-button-host"
        style={{ minHeight: '54px', overflow: 'visible', padding: '6px 0' }}
      />
      {error && (
        <div
          className={`space-y-2 text-center text-xs ${isDark ? 'text-white/70' : 'text-[#615167]'}`}
        >
          <p>Purchase controls could not load.</p>
          <button type="button" className="underline underline-offset-4" onClick={retry}>
            Try again
          </button>
          <p>
            <a href="mailto:hello@wavythought.com" className="underline underline-offset-4">
              Contact us for help
            </a>
          </p>
        </div>
      )}
    </div>
  )
}

export default ProductBuyButton
