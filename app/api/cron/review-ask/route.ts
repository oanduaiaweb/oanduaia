import { NextResponse } from 'next/server'
import { readPayments } from '@/lib/payments'
import { readCustomerStore, writeCustomerStore, customerKey } from '@/lib/customers'
import { todayTallinn } from '@/lib/enquiryStatus'
import { reviewLetter } from '@/lib/reviewEmail'
import { getResend } from '@/lib/mailer'

/**
 * The day after check-out, every guest who booked through the site gets one thank-you mail
 * asking for a Google review. Booking.com guests are not mailed: Booking.com asks them itself.
 *
 * Looks back three days so a missed run still catches the guest, and records reviewAskedAt on
 * the customer so nobody is ever asked twice. `?dry=1` lists who would be mailed, sends nothing.
 */
export const dynamic = 'force-dynamic'

const OURS = new Set(['mikkseger@gmail.com', 'oanduaiaweb@gmail.com', 'info@oanduaia.ee'])
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET
  const header = req.headers.get('authorization')
  if (secret && header === `Bearer ${secret}`) return true
  if (!secret && req.headers.get('x-vercel-cron')) return true
  return false
}

const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export async function GET(req: Request) {
  if (!authorised(req)) return NextResponse.json({ error: 'Not authorised' }, { status: 401 })
  const dry = new URL(req.url).searchParams.get('dry') === '1'

  const today = todayTallinn()
  const from = addDays(today, -3)
  const [{ payments }, store] = await Promise.all([readPayments(), readCustomerStore()])

  const stayed = payments.filter(p =>
    !p.voucher && p.house && p.checkOut &&
    p.checkOut >= from && p.checkOut < today &&
    (p.status === 'paid' || (p.method === 'cash' && p.status === 'unpaid')),
  )

  const sent: string[] = []
  const failed: string[] = []
  const seen = new Set<string>()
  for (const p of stayed) {
    const email = p.email.trim().toLowerCase()
    const key = customerKey(email)
    const note = store.people[key]
    if (seen.has(key) || !isEmail(email) || OURS.has(email) || /^test\b/i.test(p.name.trim())) continue
    if (note?.reviewAskedAt || note?.hidden) continue
    seen.add(key)
    if (dry) { sent.push(`${p.name} <${email}> ${p.lang} out ${p.checkOut}`); continue }
    const letter = reviewLetter(p.name, p.lang)
    try {
      await getResend().emails.send({
        from: 'Oanduaia <info@oanduaia.ee>',
        to: email,
        replyTo: 'info@oanduaia.ee',
        subject: letter.subject,
        text: letter.text,
      })
      store.people[key] = { ...note, reviewAskedAt: today }
      sent.push(p.name)
    } catch (error) {
      console.error('[review-ask] mail failed:', email, error)
      failed.push(p.name)
    }
    await new Promise(r => setTimeout(r, 600))
  }
  if (!dry && sent.length) await writeCustomerStore(store)

  console.info(`[review-ask] ${dry ? 'dry run, ' : ''}${sent.length} asked, ${failed.length} failed`)
  return NextResponse.json({ ok: true, dry, today, sent, failed })
}
