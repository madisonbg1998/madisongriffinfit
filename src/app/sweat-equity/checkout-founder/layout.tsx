import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'Founder Rate | Sweat Equity' },
  description: 'Claim your shares in Sweat Equity. Fitness for the woman with no off season.',
  robots: { index: false, follow: false },
}

export default function SweatEquityFounderCheckoutLayout({ children }: { children: React.ReactNode }) {
  return children
}
