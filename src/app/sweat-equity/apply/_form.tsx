'use client'

import { type FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { doblegh, elza, geistMono } from '../../fonts'

const inputClass =
  'w-full bg-white border border-[#004238]/25 rounded-lg px-4 py-3 text-[#1E0F10] placeholder:text-[#1E0F10]/35 text-base focus:outline-none focus:ring-2 focus:ring-[#004238]/20 focus:border-[#004238] transition-all duration-300'
const textareaClass = `${inputClass} min-h-[140px] resize-y`
const cardClass = 'rounded-2xl bg-[#FCF8F5] p-6 shadow-lg shadow-[#004238]/10 sm:p-8'
const labelClass = 'block text-[#1E0F10] text-base font-bold leading-snug'
const hintClass = 'mt-1 text-[#1E0F10]/60 text-sm leading-relaxed'

type Question = {
  name: string
  label: string
  hint?: string
  kind: 'short' | 'email' | 'long' | 'choice'
  options?: string[]
  optional?: boolean
  placeholder?: string
  autoComplete?: string
}

const QUESTIONS: Question[] = [
  { name: 'fullName', label: 'What’s your full name?', kind: 'short', placeholder: 'First and last name', autoComplete: 'name' },
  { name: 'email', label: 'What’s the best email to reach you?', kind: 'email', placeholder: 'you@example.com', autoComplete: 'email' },
  { name: 'instagram', label: 'What’s your Instagram handle?', kind: 'short', optional: true, placeholder: '@yourhandle' },
  {
    name: 'aboutYou',
    label: 'Tell me a little about yourself.',
    hint: 'What do you do? What are you building? What does life look like for you right now?',
    kind: 'long',
  },
  {
    name: 'sixMonthGoal',
    label: 'What are we working toward?',
    hint: 'What would you love to see, feel, or be able to do six months from now? Be as specific as you want.',
    kind: 'long',
  },
  {
    name: 'fitnessExperience',
    label: 'What has your experience with fitness been like so far?',
    hint: 'What’s worked for you? What hasn’t? Where do you find yourself getting stuck?',
    kind: 'long',
  },
  {
    name: 'whyNow',
    label: 'Why now?',
    hint: 'What’s happening in your life that’s making you ready to prioritize your health and fitness? What feels different this time?',
    kind: 'long',
  },
  {
    name: 'readyToWork',
    label: 'Are you ready to put in the work?',
    hint: 'We’ll build your plan around your life. Are you willing to show up for your training, follow through on our nutrition priorities, and communicate with me when things get tough?',
    kind: 'choice',
    options: [
      'Yes. I’m ready to show up and put in the effort.',
      'I’m interested, but I’d like to talk through what the commitment looks like.',
      'I’m not quite ready to commit yet.',
    ],
  },
  {
    name: 'readyToInvest',
    label: 'Are you ready to invest in 1:1 coaching?',
    kind: 'choice',
    options: [
      'Yes, if we’re a good fit.',
      'I’d like to talk through the details on our call.',
      'I’m interested, but I’m not financially ready yet.',
    ],
  },
  {
    name: 'startTiming',
    label: 'When would you ideally like to start?',
    kind: 'choice',
    options: ['As soon as possible', 'Within the next month', 'In 1–3 months', 'I’m exploring my options for now'],
  },
  {
    name: 'anythingElse',
    label: 'Anything else you’d like me to know?',
    hint: 'Questions, concerns, previous coaching experiences, or something you wish your last coach had understood about you. I’m all ears.',
    kind: 'long',
    optional: true,
  },
]

const INTRO = [
  'I want you to finally see what happens when you give your body the same attention you give everything you’re building. To find out what you’re capable of when you stop having to start over.',
  'I’ll build your plan around your goals and your calendar. I’ll bring the strategy, support, and accountability. What I’ll need from you is a willingness to show up, put in the effort, and communicate honestly along the way.',
  'I’ll meet you where you are, but I’ll also challenge you. I’m here to help you see what you’re capable of and give you the structure to get there.',
  'This application is our first step. Tell me a little about yourself, what you’re working toward, and why now feels like the right time.',
  'I’ll personally review your answers. If we seem like a good fit, I’ll invite you to a call to talk through what working together could look like.',
]

export default function SweatEquityApplicationForm() {
  const router = useRouter()
  const [values, setValues] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const update = (name: string, value: string) => setValues((prev) => ({ ...prev, [name]: value }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Text fields use the browser's own required check; multiple choice is checked here
    const unanswered = QUESTIONS.find((q) => q.kind === 'choice' && !q.optional && !values[q.name])
    if (unanswered) {
      setErrorMessage(`Please answer “${unanswered.label}”`)
      setStatus('error')
      document.getElementById(unanswered.name)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/sweat-equity-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error)
      router.push('/sweat-equity/apply/received')
    } catch (error) {
      setErrorMessage(error instanceof Error && error.message ? error.message : 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  const renderQuestion = (q: Question, index: number) => {
    const heading = (
      <>
        <span className={`${geistMono.className} mr-2 text-sm font-normal text-[#FF5E3E]`}>{String(index + 1).padStart(2, '0')}</span>
        {q.label}
        {q.optional && <span className="ml-2 text-sm font-normal text-[#1E0F10]/50">Optional</span>}
      </>
    )

    if (q.kind === 'choice') {
      return (
        <fieldset key={q.name} id={q.name} className={cardClass}>
          <legend className="sr-only">{q.label}</legend>
          <p className={labelClass}>{heading}</p>
          {q.hint && <p className={hintClass}>{q.hint}</p>}
          <div className="mt-4 grid gap-3">
            {q.options!.map((option) => {
              const selected = values[q.name] === option
              return (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-all duration-200 ${
                    selected ? 'border-[#004238] bg-[#004238] text-[#E4FF72]' : 'border-[#004238]/25 bg-white text-[#1E0F10] hover:border-[#004238]'
                  }`}
                >
                  <input type="radio" name={q.name} value={option} checked={selected} onChange={() => update(q.name, option)} className="sr-only" />
                  <span
                    aria-hidden
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-[#E4FF72]' : 'border-[#004238]/40'}`}
                  >
                    {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#E4FF72]" />}
                  </span>
                  <span className="text-base font-bold leading-snug">{option}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )
    }

    return (
      <div key={q.name} className={cardClass}>
        <label htmlFor={q.name} className={labelClass}>{heading}</label>
        {q.hint && <p className={hintClass}>{q.hint}</p>}
        <div className="mt-3">
          {q.kind === 'long' ? (
            <textarea
              id={q.name}
              required={!q.optional}
              value={values[q.name] ?? ''}
              onChange={(e) => update(q.name, e.target.value)}
              maxLength={4000}
              className={textareaClass}
            />
          ) : (
            <input
              id={q.name}
              type={q.kind === 'email' ? 'email' : 'text'}
              required={!q.optional}
              autoComplete={q.autoComplete}
              value={values[q.name] ?? ''}
              onChange={(e) => update(q.name, e.target.value)}
              placeholder={q.placeholder}
              maxLength={200}
              className={inputClass}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <main className={`${doblegh.className} relative min-h-screen bg-[#C7D2FF] px-6 py-8 text-[#004238] md:px-10`}>
      <form onSubmit={handleSubmit} className="relative mx-auto max-w-2xl">
        <Image src="/sweat-equity/logo-tangerine-pine.svg" alt="Sweat Equity" width={150} height={50} priority className="h-auto w-[130px] md:w-[150px]" />

        <h1 className={`${elza.className} mt-14 text-[2.75rem] uppercase leading-none sm:text-6xl`}>Apply for Sweat Equity</h1>
        <p className="mt-8 text-2xl font-bold">I&rsquo;m glad you&rsquo;re here.</p>
        <div className="mt-4 mb-12 max-w-xl space-y-4 text-lg leading-relaxed">
          {INTRO.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="pt-2 pb-5">
          <div className="flex items-center gap-4">
            <p className={`${geistMono.className} text-sm text-[#004238]`}>11 questions</p>
            <span aria-hidden className="h-px flex-1 bg-[#FF5E3E]" />
          </div>
          <h2 className={`${elza.className} mt-3 text-3xl uppercase leading-none text-[#004238] sm:text-4xl`}>The Sweat Equity Application</h2>
        </div>

        <div className="space-y-5">{QUESTIONS.map(renderQuestion)}</div>

        <div className="mt-12 pb-16">
          <button
            type="submit"
            disabled={status === 'loading'}
            className={`${geistMono.className} inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-[#004238] px-10 py-4 text-sm text-[#E4FF72] transition-colors duration-300 hover:bg-[#1E0F10] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF5E3E] disabled:cursor-wait disabled:opacity-70 sm:w-auto`}
          >
            {status === 'loading' ? 'Sending...' : 'Submit My Application'}
          </button>
          <div aria-live="polite">
            {status === 'error' && <p className="mt-4 text-sm font-bold text-[#C5381C]">{errorMessage}</p>}
          </div>
        </div>
      </form>
    </main>
  )
}
