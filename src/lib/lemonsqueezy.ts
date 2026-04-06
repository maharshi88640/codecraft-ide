import { LemonSqueezy } from '@lemonsqueezy/lemonsqueezy.js'

export const lemonsqueezy = new LemonSqueezy({
  apiKey: process.env.LEMONSQUEEZY_API_KEY || 'your-api-key-here',
  onError: (error) => console.error('Lemon Squeezy error:', error),
})

export { createCheckout, createPayment } from '@lemonsqueezy/lemonsqueezy.js'
