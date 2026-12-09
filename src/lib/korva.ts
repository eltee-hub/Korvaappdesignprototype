export const currencies = ['NGN', 'USD', 'EUR', 'GBP'] as const
export type Currency = (typeof currencies)[number]
export const rates: Record<Currency, number> = { NGN: 1, USD: 1385.7, EUR: 1480.4, GBP: 2550.0225806451613 }
export const opening: Record<Currency, number> = { NGN: 23500000, USD: 125000, EUR: 42000, GBP: 31000 }
export const kinds = ['Send', 'Add money', 'Convert', 'Client payment', 'Airtime', 'Data', 'Electricity', 'Cable TV', 'Internet', 'Water', 'Education'] as const
export type Kind = (typeof kinds)[number]
export type Entry = { reference: string; kind: Kind; target: string; currency: Currency; amount: number; destination?: Currency | null; received?: number | null; createdAt: string }
export type Profile = { name: string; email: string; phone: string; notifications: boolean; cardName?: string | null; frozen?: boolean | null; online?: boolean | null; limit?: number | null }
export const money = (amount: number, currency: Currency = 'NGN') =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).format(amount / 100)
export const isCredit = (kind: Kind) => kind === 'Add money' || kind === 'Client payment'
export function balances(entries: Entry[]) {
  const result = { ...opening }
  for (const t of entries) {
    result[t.currency] += isCredit(t.kind) ? t.amount : -t.amount
    if (t.destination && t.received) result[t.destination] += t.received
  }
  return result
}
export const currencyNames = { NGN: 'Nigerian Naira', USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound' }
