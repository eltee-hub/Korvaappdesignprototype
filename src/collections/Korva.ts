import { APIError, type Access, type CollectionConfig } from 'payload'
import { balances, currencies, isCredit, kinds, rates, type Entry } from '../lib/korva'

const self: Access = ({ req }) => req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false
const owned: Access = ({ req }) => req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false
export const Users = {
  slug: 'users',
  auth: { tokenExpiration: 60 * 60 * 8, maxLoginAttempts: 5, lockTime: 600000 },
  admin: { useAsTitle: 'email' },
  access: { admin: () => false, create: ({ req }) => req.context.korvaSignup === true, read: self, update: args => args.req.context.korvaProfile === true ? self(args) : false, delete: () => false },
  hooks: {
    beforeOperation: [({ args, operation, req }) => {
      if (operation === 'forgotPassword' && req.context.korvaRecovery !== true) throw new APIError('Generate a recovery code from KORVA Security.', 403)
      if (operation === 'resetPassword' && 'data' in args && typeof args.data?.password === 'string' && args.data.password.length < 8) throw new APIError('Use at least 8 characters.', 400)
      return args
    }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'phone', type: 'text', required: true, maxLength: 18 },
    { name: 'notifications', type: 'checkbox', defaultValue: true },
    { name: 'cardName', type: 'text', maxLength: 40 },
    { name: 'frozen', type: 'checkbox', defaultValue: false },
    { name: 'online', type: 'checkbox', defaultValue: true },
    { name: 'limit', type: 'number', min: 1, max: 10000, defaultValue: 250 },
  ],
} satisfies CollectionConfig

export const DemoTransactions = {
  slug: 'demo-transactions',
  admin: { useAsTitle: 'reference' },
  access: { read: owned, create: ({ req }) => req.context.korvaTransaction === true && req.user?.collection === 'users', update: () => false, delete: () => false },
  fields: [
    { name: 'owner', type: 'relationship', relationTo: 'users', required: true, index: true, access: { create: () => false, update: () => false } },
    { name: 'reference', type: 'text', required: true, unique: true },
    { name: 'kind', type: 'select', options: [...kinds], required: true },
    { name: 'target', type: 'text', required: true, maxLength: 110 },
    { name: 'currency', type: 'select', options: [...currencies], required: true },
    { name: 'amount', type: 'number', min: 1, max: 100000000, required: true },
    { name: 'destination', type: 'select', options: [...currencies] },
    { name: 'received', type: 'number', access: { create: () => false, update: () => false } },
  ],
  hooks: {
    beforeValidate: [({ data, req }) => ({ ...data, owner: req.user?.id })],
    beforeChange: [async ({ data, req }) => {
      const entry = data as Entry
      if (!req.user || !Number.isSafeInteger(entry.amount)) throw new APIError('Enter a valid amount.', 400)
      if (entry.kind === 'Convert') {
        if (!entry.destination || entry.destination === entry.currency) throw new APIError('Select two different currencies.', 400)
        data.received = Math.round(entry.amount * rates[entry.currency] / rates[entry.destination])
        if (data.received < 1) throw new APIError('Amount is too small to convert.', 400)
      } else {
        data.destination = null
      }
      if (!isCredit(entry.kind)) {
        const { docs } = await req.payload.find({ collection: 'demo-transactions', user: req.user, req, overrideAccess: false, pagination: false, depth: 0 })
        if (entry.amount > balances(docs)[entry.currency]) throw new APIError('Insufficient demo balance.', 400)
      }
      return data
    }],
  },
} satisfies CollectionConfig
