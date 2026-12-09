import { auth, loadPayload } from '@/lib/app-auth'
import { currencies, kinds, type Currency, type Kind, type Profile } from '@/lib/korva'

const response = (data: object, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
const err = (error: string, status = 400) => response({ error }, status)
const profile = ({ name, email, phone, notifications, cardName, frozen, online, limit }: Omit<Profile, 'notifications'> & { notifications?: boolean | null }): Profile => ({ name, email, phone, notifications: notifications !== false, cardName, frozen, online, limit })
export async function GET() {
  try {
    const user = await auth.current()
    if (!user) return response({ profile: null, entries: [] })
    const { docs } = await (await loadPayload()).find({ collection: 'demo-transactions', user, overrideAccess: false, pagination: false, depth: 0, sort: '-createdAt' })
    return response({ profile: profile(user), entries: docs.map(({ owner: _owner, ...entry }) => entry) })
  } catch { return err('Could not load your account. Please try again.', 503) }
}

const queue = new Map<string, Promise<unknown>>()
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json') || request.headers.get('sec-fetch-site') === 'cross-site') return err('Invalid request.', 403)
  let data: Record<string, unknown>
  try { data = await request.json(); if (!data || typeof data !== 'object') return err('Invalid request.') } catch { return err('Invalid request.') }
  const value = (key: string, size = 120) => typeof data[key] === 'string' && data[key].length <= size ? data[key].trim() : ''
  const email = value('email').toLowerCase()
  const password = typeof data.password === 'string' && data.password.length <= 128 ? data.password : ''
  const action = value('action')
  try {
    if (action === 'logout') { await auth.logout(); return response({}) }
    const payload = await loadPayload()
    if (action === 'reset') {
      if (password.length < 8 || !value('token', 300)) return err('Enter your recovery code and a password of at least 8 characters.')
      try { await payload.resetPassword({ collection: 'users', data: { password, token: value('token', 300) }, overrideAccess: false }) }
      catch { return err('This recovery code is invalid or expired.') }
      return response({})
    }
    if (action === 'signup' || action === 'login') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) return err('Enter a valid email and password.')
      if (action === 'signup') {
        const name = value('name', 80), phone = value('phone', 18)
        if (name.length < 2 || !/^\+?[0-9]{10,15}$/.test(phone) || password.length < 8 || value('code') !== '123456') return err('Check your profile details, demo code, and password.')
        try { await payload.create({ collection: 'users', data: { name, phone, email, password }, context: { korvaSignup: true }, overrideAccess: false }) }
        catch { return err('Could not create this account. If it already exists, log in instead.') }
      }
      try { await auth.login(email, password) } catch { return err('Unable to sign in. Check your credentials or try again later.', 401) }
      return GET()
    }
    const user = await auth.current()
    if (!user) return err('Your session has ended. Please log in again.', 401)
    if (action === 'recovery') {
      const token = await payload.forgotPassword({ collection: 'users', data: { email: user.email }, disableEmail: true, expiration: 30 * 24 * 60 * 60 * 1000, overrideAccess: false, context: { korvaRecovery: true }, req: { user } })
      return token ? response({ token }) : err('Could not generate a recovery code.')
    }
    if (action === 'profile') {
      const update: Partial<Profile> = {}
      if ('name' in data || 'phone' in data) {
        if (value('name', 80).length < 2 || !/^\+?[0-9]{10,15}$/.test(value('phone', 18))) return err('Enter a name and a valid phone number.')
        update.name = value('name', 80); update.phone = value('phone', 18)
      }
      for (const key of ['notifications', 'frozen', 'online'] as const) if (typeof data[key] === 'boolean') update[key] = data[key]
      if ('cardName' in data) {
        update.cardName = value('cardName', 40) || null
        if (!update.cardName && data.cardName !== null) return err('Enter a card nickname.')
      }
      if ('limit' in data) {
        if (typeof data.limit !== 'number' || !Number.isInteger(data.limit) || data.limit < 1 || data.limit > 10000) return err('Enter a limit from 1 to 10,000.')
        update.limit = data.limit
      }
      return response({ profile: profile(await payload.update({ collection: 'users', user, id: user.id, data: update, context: { korvaProfile: true }, overrideAccess: false })) })
    }
    if (action === 'transaction') {
      const currency = value('currency') as Currency, destination = value('destination') as Currency, kind = value('kind') as Kind
      const amount = data.amount, target = value('target', 110), reference = value('reference', 50)
      if (!currencies.includes(currency) || !kinds.includes(kind) || typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount < 1 || amount > 100000000 || !target || !/^[\da-f-]{36}$/i.test(reference)) return err('Check the transaction details.')
      if (kind === 'Send' && value('passcode') !== '1234') return err('Use the demo passcode 1234 to confirm the transfer.')
      if (kind === 'Convert' && (!currencies.includes(destination) || destination === currency)) return err('Select two different currencies.')
      const key = String(user.id)
      const prior = queue.get(key) ?? Promise.resolve()
      const job = prior.catch(() => {}).then(async () => {
        const existing = await payload.find({ collection: 'demo-transactions', user, overrideAccess: false, depth: 0, limit: 1, where: { reference: { equals: reference } } })
        if (!existing.docs.length) await payload.create({ collection: 'demo-transactions', user, overrideAccess: false, depth: 0, context: { korvaTransaction: true }, data: { owner: user.id, kind, target, reference, amount, currency, destination: kind === 'Convert' ? destination : null } })
      })
      queue.set(key, job)
      try { await job } finally { if (queue.get(key) === job) queue.delete(key) }
      return GET()
    }
    return err('Action not found.', 404)
  } catch (error) {
    if (error instanceof Error && /Insufficient demo balance|too small to convert/.test(error.message)) return err(error.message)
    return err('The request could not be completed. Please try again.', 503)
  }
}
