export const SHOPIFY_BUY_BUTTON_CONFIG = {
  scriptUrl: 'https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js',
  productId: '7944646787151',
  domain: 'wu3vyk-k9.myshopify.com',
  storefrontAccessToken: '6ca44531eca180e9b4594f70cc526427',
  moneyFormat: '%24%7B%7Bamount%7D%7D',
  hostIds: {
    modal: 'product-component-1765833870392-modal',
    ghost: 'product-component-1765833870392-ghost',
  },
  productMounts: [
    {
      conceptId: 'concept-01',
      productId: '7944646787151',
      nodeId: 'product-component-1765833870392',
    },
    {
      conceptId: 'concept-03',
      productId: '7939954409551',
      nodeId: 'product-component-1765863659143',
    },
  ],
}

// Shopify renders in its own document, so it can't inherit the page's theme or controls.
const font = "Nunito, 'Helvetica Neue', Arial, sans-serif"
const ink = '#231828'
const gradient = 'linear-gradient(105deg, #ffb765, #ff86b9 52%, #d397fb)'
const buttonStyle = {
  'box-sizing': 'border-box',
  'min-height': '46px',
  'font-family': font,
  'font-size': '12px',
  'font-weight': '800',
  'line-height': '18px',
  'text-transform': 'uppercase',
  'letter-spacing': '0.15em',
  'border-radius': '999px',
  padding: '13px 12px',
  border: '1px solid transparent',
  'background-color': '#ff86b9',
  'background-origin': 'border-box',
  'background-image': gradient,
  color: ink,
  'box-shadow': 'none',
  ':hover': {
    color: ink,
    'box-shadow': 'inset 0 0 0 24px rgba(255,255,255,0.15)',
  },
  ':focus': {
    color: ink,
    'box-shadow': 'inset 0 0 0 3px #231828, inset 0 0 0 5px #fff',
  },
}

const fieldStyle = {
  'box-sizing': 'border-box',
  'font-family': font,
  'font-size': '13px',
  'line-height': '20px',
  'letter-spacing': 'normal',
  'text-transform': 'none',
  'border-radius': '12px',
  border: '1px solid #948695',
  color: ink,
  'background-color': '#fffcff',
  ':focus': {
    'box-shadow': 'inset 0 0 0 2px #7e337a',
  },
}

export const SHOPIFY_PRODUCT_OPTIONS = {
  product: {
    styles: {
      product: {
        width: '100%',
        'max-width': '100%',
        margin: '0',
      },
      button: { ...buttonStyle, width: '100%' },
      quantityInput: { ...fieldStyle },
    },
    contents: {
      img: false,
      title: false,
      price: false,
    },
    text: {
      button: 'Add to Cart',
    },
  },
  option: {
    styles: {
      // Pair the lamp choices while keeping the longer sticker sizes full width.
      option: {
        display: 'inline-block',
        'vertical-align': 'top',
        width: '100%',
        ':first-child:nth-last-child(2)': { width: '47%', 'margin-right': '5%' },
        ':nth-child(2):last-child': { width: '48%', 'margin-top': '0' },
      },
      label: {
        'font-family': font,
        'font-size': '12px',
        'font-weight': '700',
        color: ink,
        'background-color': '#f7f0f8',
        'border-radius': '8px',
        padding: '3px 8px',
        width: 'fit-content',
      },
      select: {
        ...fieldStyle,
        width: '100%',
        'min-height': '44px',
        padding: '11px 28px 11px 12px',
        'box-shadow': 'none',
      },
      wrapper: {
        'border-radius': '12px',
        border: 'none',
        overflow: 'hidden',
        'background-color': 'transparent',
      },
    },
  },
  modalProduct: {
    contents: {
      img: false,
      imgWithCarousel: true,
      button: false,
      buttonWithQuantity: true,
    },
    styles: {
      product: {
        'background-color': '#ffffff',
        border: '1px solid rgba(31,27,31,0.15)',
        'border-radius': '24px',
        padding: '16px',
      },
      button: { ...buttonStyle },
      quantityInput: { ...fieldStyle },
    },
    text: {
      button: 'Add to Cart',
    },
  },
  cart: {
    styles: {
      cart: {
        'background-color': '#ffffff',
        border: '1px solid rgba(31,27,31,0.12)',
        'border-radius': '24px',
        'box-shadow': '0 35px 70px rgba(31,27,31,0.18)',
      },
      footer: {
        'background-color': 'transparent',
      },
      title: {
        'font-family': font,
        'letter-spacing': '0.15em',
        'text-transform': 'uppercase',
        color: ink,
      },
      lineItems: {
        color: '#4b3a53',
      },
      button: { ...buttonStyle },
    },
    text: {
      total: 'Subtotal',
      button: 'Checkout',
    },
  },
  toggle: {
    styles: {
      toggle: {
        'font-family': font,
        'background-image': gradient,
        border: '1px solid transparent',
        color: ink,
      },
      count: {
        'font-size': '13px',
        'font-weight': '700',
        color: ink,
      },
    },
  },
}
