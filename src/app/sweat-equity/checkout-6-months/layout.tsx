import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: '6 Months | Sweat Equity' },
  description: 'Claim your shares in Sweat Equity. Fitness for the woman with no off season.',
  robots: { index: false, follow: false },
}

export default function SweatEquitySixMonthCheckoutLayout({ children }: { children: React.ReactNode }) {
  return children
}
