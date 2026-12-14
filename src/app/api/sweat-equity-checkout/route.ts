import { NextRequest, NextResponse } from 'next/server'

const WORKSPACE_SLUG = 'madisongriffinfitcom'

// Adhara commerce records for each Sweat Equity checkout page
const PLANS = {
  // $750/month subscription at /sweat-equity/checkout
  monthly: {
    productId: '8a8a4047-d4ae-442b-89a4-d73cb83bcc45',
    priceId: '6400175c-5b11-45b4-83a4-ca7b6beccea0',
    checkoutPath: '/sweat-equity/checkout',
  },
  // Hidden $3,750 one-time payment for 6 months (6 for the price of 5) at /sweat-equity/checkout-6-months
  sixMonths: {
    productId: '4193c8f9-0e05-4874-9b62-4acb2c7e5f90',
    priceId: '679e8d4a-2638-4edb-97b3-dade6fb61cf8',
    checkoutPath: '/sweat-equity/checkout-6-months',
  },
  // Hidden $333/month discounted founder rate subscription at /sweat-equity/checkout-founder
  founder: {
    productId: '48d497eb-4810-4ece-a638-f9d62f608b18',
    priceId: '77b438f0-020d-40ac-8021-7bf9a9c9284a',
    checkoutPath: '/sweat-equity/checkout-founder',
  },
} as const

export async function POST(request: NextRequest) {
  const baseUrl = process.env.ADHARA_BASE_URL || 'https://api.adharaweb.com'
  const origin = request.nextUrl.origin

  const body = await request.json().catch(() => ({}))
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim().slice(0, 50) : ''
  if (!firstName) {
    return NextResponse.json({ error: 'First name is required.' }, { status: 400 })
  }
  const plan =
    body.plan === 'sixMonths' ? PLANS.sixMonths : body.plan === 'founder' ? PLANS.founder : PLANS.monthly
  // Optional discount code, passed through from a private ?code= link (Adhara validates it)
  const discountCode =
    typeof body.discountCode === 'string' && /^[A-Za-z0-9_-]{3,50}$/.test(body.discountCode.trim())
      ? body.discountCode.trim()
      : undefined

  const createSession = (code?: string) =>
    fetch(`${baseUrl}/api/v1/public/shop/${WORKSPACE_SLUG}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item_type: 'product',
        item_id: plan.productId,
        price_id: plan.priceId,
        quantity: 1,
        ...(code ? { discount_code: code } : {}),
        // Stripe fills in {CHECKOUT_SESSION_ID}; the welcome page uses it to verify payment
        success_url: `${origin}/sweat-equity/welcome?session_id={CHECKOUT_SESSION_ID}&first_name=${encodeURIComponent(firstName)}`,
        cancel_url: `${origin}${plan.checkoutPath}`,
      }),
    })

  try {
    let res = await createSession(discountCode)
    // An expired or invalid code should never block a purchase: fall back to full price
    if (!res.ok && discountCode) {
      console.error('Discount code rejected, continuing without it:', res.status, await res.text())
      res = await createSession()
    }

    if (!res.ok) {
      console.error('Adhara Sweat Equity checkout failed:', res.status, await res.text())
      return NextResponse.json({ error: 'Checkout is unavailable right now.' }, { status: 502 })
    }

    const { checkout_url: checkoutUrl } = await res.json()
    return NextResponse.json({ checkoutUrl })
  } catch (error) {
    console.error('Sweat Equity checkout error:', error)
    return NextResponse.json({ error: 'Checkout is unavailable right now.' }, { status: 500 })
  }
}
