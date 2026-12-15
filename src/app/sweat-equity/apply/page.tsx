import type { Metadata } from 'next'
import SweatEquityApplicationForm from './_form'

export const metadata: Metadata = {
  title: 'Apply for Sweat Equity | Madison Griffin',
  description: 'Apply for Sweat Equity, 1:1 coaching with Madison Griffin.',
}

export default function SweatEquityApplyPage() {
  return <SweatEquityApplicationForm />
}
