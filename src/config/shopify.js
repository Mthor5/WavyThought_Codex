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

export const SHOPIFY_PRODUCT_OPTIONS = {
  product: {
    styles: {
      product: {
        '@media (min-width: 601px)': {
          'max-width': 'calc(25% - 20px)',
          'margin-left': '20px',
          'margin-bottom': '50px',
        },
      },
      button: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '13px',
        'text-transform': 'uppercase',
        'letter-spacing': '0.35em',
        'border-radius': '999px',
        'padding-top': '14px',
        'padding-bottom': '14px',
        'padding-left': '34px',
        'padding-right': '34px',
        width: '100%',
        border: '1px solid transparent',
        'background-color': 'transparent',
        'background-image':
          'linear-gradient(120deg, rgba(255,190,120,0.95), rgba(255,110,175,0.92))',
        color: '#1f1b1f',
        'box-shadow': 'none',
        transition: 'transform 200ms ease, opacity 200ms ease',
        ':hover': {
          transform: 'translateY(-1px)',
          color: '#1f1b1f',
        },
        ':focus': {
          color: '#1f1b1f',
          'box-shadow': 'inset 0 0 0 3px #1f1b1f, inset 0 0 0 5px #fff',
        },
      },
      quantityInput: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '13px',
        'letter-spacing': '0.15em',
        'text-transform': 'uppercase',
        'border-radius': '999px',
        'padding-top': '12px',
        'padding-bottom': '12px',
        'padding-left': '18px',
        'padding-right': '18px',
        border: '1px solid rgba(31,27,31,0.15)',
        color: '#1f1b1f',
        'background-color': 'rgba(255,255,255,0.9)',
      },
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
      // Shopify renders its controls in a separate document, outside the page theme.
      label: {
        'font-size': '13px',
        'font-weight': '600',
        color: '#1f1b1f',
        'background-color': '#fff3fa',
        'border-radius': '999px',
        padding: '3px 10px',
        width: 'fit-content',
      },
      select: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '12px',
        'letter-spacing': '0.03em',
        'text-transform': 'uppercase',
        'border-radius': '999px',
        'padding-top': '12px',
        'padding-bottom': '12px',
        'padding-left': '12px',
        'padding-right': '30px',
        border: '1px solid rgba(31,27,31,0.2)',
        'background-color': 'rgba(255,255,255,0.85)',
        color: '#1f1b1f',
        'box-shadow': '0 12px 30px rgba(31,27,31,0.12)',
        ':focus': {
          'box-shadow': 'inset 0 0 0 2px #7e337a',
        },
      },
      wrapper: {
        'border-radius': '999px',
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
        'background-color': 'rgba(255,255,255,0.8)',
        border: '1px solid rgba(31,27,31,0.15)',
        'border-radius': '32px',
        padding: '12px',
      },
      button: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '13px',
        'text-transform': 'uppercase',
        'letter-spacing': '0.35em',
        'border-radius': '999px',
        'padding-top': '14px',
        'padding-bottom': '14px',
        'padding-left': '34px',
        'padding-right': '34px',
        border: '1px solid transparent',
        'background-color': 'transparent',
        'background-image':
          'linear-gradient(120deg, rgba(255,190,120,0.95), rgba(255,110,175,0.92))',
        color: '#1f1b1f',
        'box-shadow': 'none',
      },
      quantityInput: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '13px',
        'letter-spacing': '0.15em',
        'text-transform': 'uppercase',
        'border-radius': '999px',
        'padding-top': '12px',
        'padding-bottom': '12px',
        'padding-left': '18px',
        'padding-right': '18px',
        border: '1px solid rgba(31,27,31,0.15)',
        color: '#1f1b1f',
        'background-color': 'rgba(255,255,255,0.9)',
      },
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
        'border-radius': '28px',
        'box-shadow': '0 35px 70px rgba(31,27,31,0.18)',
      },
      footer: {
        'background-color': 'transparent',
      },
      title: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'letter-spacing': '0.25em',
        'text-transform': 'uppercase',
        color: '#1f1b1f',
      },
      lineItems: {
        color: '#4b3a53',
      },
      button: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'font-size': '13px',
        'text-transform': 'uppercase',
        'letter-spacing': '0.35em',
        'border-radius': '999px',
        'padding-top': '14px',
        'padding-bottom': '14px',
        'padding-left': '34px',
        'padding-right': '34px',
        border: '1px solid transparent',
        'background-color': 'transparent',
        'background-image':
          'linear-gradient(120deg, rgba(255,190,120,0.95), rgba(255,110,175,0.92))',
        color: '#1f1b1f',
      },
    },
    text: {
      total: 'Subtotal',
      button: 'Checkout',
    },
  },
  toggle: {
    styles: {
      toggle: {
        'font-family': "Space Grotesk, 'Helvetica Neue', sans-serif",
        'background-image':
          'linear-gradient(120deg, rgba(255,190,120,0.95), rgba(255,110,175,0.92))',
        border: '1px solid transparent',
        color: '#1f1b1f',
        'text-transform': 'uppercase',
        'letter-spacing': '0.3em',
      },
      count: {
        'font-size': '13px',
        color: '#1f1b1f',
      },
    },
  },
}
