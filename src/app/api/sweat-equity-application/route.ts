import { NextRequest, NextResponse } from 'next/server'

// Every question on /sweat-equity/apply, with a max length so nothing oversized reaches Adhara
const FIELDS: Record<string, number> = {
  fullName: 100,
  email: 200,
  instagram: 100,
  aboutYou: 4000,
  sixMonthGoal: 4000,
  fitnessExperience: 4000,
  whyNow: 4000,
  readyToWork: 200,
  readyToInvest: 200,
  startTiming: 200,
  anythingElse: 4000,
}

// Everything except Instagram and "anything else" must be answered
const REQUIRED = ['fullName', 'email', 'aboutYou', 'sixMonthGoal', 'fitnessExperience', 'whyNow', 'readyToWork', 'readyToInvest', 'startTiming']

export async function POST(request: NextRequest) {
  const baseUrl = process.env.ADHARA_BASE_URL || 'https://api.adharaweb.com'
  const formSlug = process.env.ADHARA_SWEAT_EQUITY_APPLICATION_FORM_SLUG || 'sweat-equity-application'
  const apiKey = process.env.ADHARA_API_KEY
  const workspaceId = process.env.ADHARA_WORKSPACE_ID
  if (!apiKey || !workspaceId) {
    console.error('Missing Adhara environment variables')
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  const body = await request.json().catch(() => ({}))
  const data: Record<string, string> = {}
  for (const [name, max] of Object.entries(FIELDS)) {
    const value = body[name]
    if (typeof value === 'string' && value.trim()) data[name] = value.trim().slice(0, max)
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json({ error: 'Please add a valid email.' }, { status: 400 })
  }
  if (REQUIRED.some((name) => !data[name])) {
    return NextResponse.json({ error: 'Please answer every question that isn’t marked optional.' }, { status: 400 })
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/forms/${formSlug}/submit`, {
      method: 'POST',
      headers: { 'X-API-Key': apiKey, 'X-Workspace-ID': workspaceId, 'Content-Type': 'application/json' },
      body: JSON.stringify({ response_data: data }),
    })
    if (!res.ok) {
      const text = await res.text()
      console.error('Adhara Sweat Equity application failed:', res.status, text)
      // Adhara validation (e.g. a throwaway email address): show its message so the person can fix it
      if (res.status === 422) {
        let message: unknown
        try {
          message = JSON.parse(text)?.detail?.message
        } catch {}
        if (typeof message === 'string' && message) return NextResponse.json({ error: message }, { status: 400 })
      }
      return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 502 })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Sweat Equity application error:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
