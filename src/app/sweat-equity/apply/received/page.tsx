import type { Metadata } from 'next'
import Image from 'next/image'
import { doblegh, elza } from '../../../fonts'

export const metadata: Metadata = {
  title: 'Application Received | Sweat Equity',
  robots: { index: false, follow: false },
}

export default function SweatEquityApplicationReceivedPage() {
  return (
    <main className={`${doblegh.className} flex min-h-screen flex-col items-center justify-center bg-[#E4FF72] px-6 py-16 text-center text-[#004238]`}>
      <Image src="/sweat-equity/logo-pine.svg" alt="Sweat Equity" width={170} height={57} priority className="h-auto w-[170px]" />
      <h1 className={`${elza.className} mt-12 max-w-3xl text-5xl uppercase leading-none sm:text-7xl`}>
        Application received! <span aria-hidden>💚</span>
      </h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed">
        Thanks for sharing a little about yourself and what you&rsquo;re working toward.
      </p>
      <p className="mt-4 max-w-md text-lg leading-relaxed">
        I&rsquo;ll review your application personally. If I think we&rsquo;d work well together, I&rsquo;ll email you a link to schedule our call.
      </p>
      <p className="mt-10 text-lg">Talk soon,</p>
      <p className="mt-1 text-2xl font-bold">Madison</p>
    </main>
  )
}
