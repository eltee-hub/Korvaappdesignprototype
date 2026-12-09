import { cookies } from 'next/headers'
import { createPayloadRequest, getPayload, JWTAuthentication, logoutOperation } from 'payload'
import config from '@payload-config'

export const loadPayload = () => getPayload({ config })
export function createAppAuth(collection: 'users') {
  const key = 'app-session'
  return {
    async current() {
      const token = (await cookies()).get(key)?.value
      if (!token) return null
      const payload = await loadPayload()
      const headers = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: 'true' })
      // Resolve the dedicated app cookie with Payload's local strategy, not the
      // managed Figma admin strategy. Payload still verifies the session record.
      const { user } = await JWTAuthentication({ payload, headers, canSetHeaders: false, isGraphQL: false, strategyName: 'local-jwt' })
      return user?.collection === collection ? user : null
    },
    async login(email: string, password: string) {
      const { token, user } = await (await loadPayload()).login({ collection, data: { email, password }, overrideAccess: false })
      if (!token) throw new Error('No session')
      const secure = process.env.NODE_ENV === 'production' || process.env.FIGMA_PUBLIC_URL?.startsWith('https:')
      ;(await cookies()).set(key, token, { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', path: '/', maxAge: 28800, partitioned: !!secure })
      return user
    },
    async logout() {
      const user = await this.current()
      if (user) {
        const payload = await loadPayload()
        const req = await createPayloadRequest({ payload, req: { user, headers: new Headers() } })
        await logoutOperation({ collection: payload.collections[collection], req })
      }
      const secure = process.env.NODE_ENV === 'production' || process.env.FIGMA_PUBLIC_URL?.startsWith('https:')
      ;(await cookies()).set(key, '', { httpOnly: true, secure, sameSite: secure ? 'none' : 'lax', path: '/', maxAge: 0, partitioned: !!secure })
    },
  }
}
export const auth = createAppAuth('users')
