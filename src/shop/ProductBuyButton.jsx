import { useEffect, useRef, useState } from 'react'
import { mountShopifyProduct } from '../lib/shopifyClient'

const ProductBuyButton = ({ productId, nodeId }) => {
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
    <div className="min-w-0 w-full" aria-live="polite">
      <div
        ref={hostRef}
        id={nodeId}
        className="shopify-buy-button-host min-h-[46px] w-full"
        hidden={error}
      />
      {error && (
        <div className="space-y-3 text-center text-sm text-[color:var(--muted)]">
          <p>Purchase controls could not load.</p>
          <button type="button" className="wt-button wt-button--outline w-full" onClick={retry}>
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
