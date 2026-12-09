'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { balances, currencies, currencyNames, isCredit, money, rates, type Currency, type Entry, type Kind, type Profile } from '@/lib/korva'
import { Flag, Icon } from './assets'

const endpoint = '/api/korva'
const panel = 'rounded-[20px] border border-line bg-white'
const input = 'min-h-14 w-full rounded-2xl border border-line bg-white px-4 text-ink placeholder:text-muted'
const sub = 'text-sm leading-5 text-muted'
const primary = 'min-h-14 w-full rounded-2xl bg-volt px-4 font-mediumface font-medium text-ink hover:brightness-95 disabled:cursor-wait disabled:brightness-90'
const simple = 'min-h-11 px-2 text-indigo hover:underline'
const tabs = [['Home', 'ecf7d'], ['Accounts', 'ab13b'], ['Bills', '9d191'], ['Cards', '7728b'], ['More', '01aa5']] as const
const billers = [['Airtime', '6e009'], ['Data', '9bd09'], ['Electricity', 'a50c9'], ['Cable TV', '0b8a8'], ['Internet', 'ae434'], ['Water', 'e7ff4'], ['Education', '25e97'], ['More', '6c247']] as const
const providers: Record<string, string[]> = {
  Airtime: ['MTN', 'Airtel', 'Glo', '9mobile'], Data: ['MTN', 'Airtel', 'Glo', '9mobile'],
  Electricity: ['Ikeja Electric', 'Eko Electric', 'Abuja Electric'], 'Cable TV': ['DStv', 'GOtv', 'StarTimes'],
  Internet: ['Spectranet', 'Smile'], Water: ['Lagos Water Corporation', 'Abuja Water Board'], Education: ['WAEC', 'JAMB'],
}
const recipients = [['Cassandra Adewale', 'Access bank · •••• 4821'], ['Aisha Oladuke', 'GTB · •••• 1904'], ['Chigozie Otuto', 'Partner bank · •••• 7732']]
const quick = [['Send', 'c0484'], ['Add money', '6b862'], ['Convert', 'b8aba'], ['Get paid', 'da47b']] as const
const guest: Profile = { name: 'Tobi Adeyemi', email: 'tobi@example.test', phone: '+2348012345678', notifications: true }
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase()
const magnitude = (value: string) => /^\d{1,7}(\.\d{1,2})?$/.test(value.trim()) ? Math.round(Number(value) * 100) : 0
const glyph = (name: string) => <Icon file={`${name}.svg`} />
const historyDemo = (): Entry[] => [
  ['Client payment', 'Synq Technologies', 'USD', 45000, null, null],
  ['Airtime', 'MTN', 'NGN', 200000, null, null],
  ['Convert', '$200.00 to ₦271,090.00', 'USD', 20000, 'NGN', 27109000],
  ['Electricity', 'Ikeja Electric', 'NGN', 1500000, null, null],
].map(([kind, target, currency, amount, destination, received], i) => ({ reference: `sample-${i + 1}`, kind, target, currency, amount, destination, received, createdAt: new Date(Date.now() - i * 86400000).toISOString() } as Entry))

function Button({ children, onClick, busy }: { children: ReactNode; onClick?: () => void; busy?: boolean }) {
  return <button type={onClick ? 'button' : 'submit'} className={primary} disabled={busy} onClick={onClick}>{busy ? 'Please wait…' : children}</button>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm font-mediumface font-medium">{label}{children}</label>
}
function Password({ label = 'Password', name = 'password', min = 1 }: { label?: string; name?: string; min?: number }) {
  const [visible, show] = useState(false)
  return <div className="relative"><label className="grid gap-2 text-sm font-mediumface font-medium">{label}<input className={`${input} pr-20`} name={name} type={visible ? 'text' : 'password'} required minLength={min} maxLength={128} autoComplete={min >= 8 ? 'new-password' : 'current-password'} /></label><button type="button" aria-pressed={visible} aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => show(!visible)} className="absolute right-2 bottom-1 min-h-11 px-2 text-sm text-indigo">{visible ? 'Hide' : 'Show'}</button></div>
}
function Rows({ children }: { children: ReactNode }) { return <div className={`${panel} divide-y divide-line`}>{children}</div> }
function Row({ title, detail, icon, right, onClick }: { title: string; detail?: string; icon?: ReactNode; right?: ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="flex min-h-[72px] w-full items-center gap-3 rounded-[inherit] px-5 py-3 text-left hover:bg-cloud/60">
    {icon && <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-cloud text-sm font-semibold">{icon}</span>}
    <span className="min-w-0 flex-1 break-words"><span className="block font-mediumface font-medium leading-6">{title}</span>{detail && <span className={`block ${sub}`}>{detail}</span>}</span>
    <span className="shrink-0">{right ?? glyph('c8942')}</span>
  </button>
}
function Section({ title, action }: { title: string; action?: () => void }) {
  return <div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold tracking-[-.2px]">{title}</h2>{action && <button type="button" className="min-h-11 text-sm text-muted hover:underline" onClick={action}>See all</button>}</div>
}
function Search({ value, set, placeholder }: { value: string; set: (s: string) => void; placeholder: string }) {
  return <label className="relative block"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">{glyph('326c0')}</span><input type="search" className={`${input} pl-11`} aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => set(e.target.value)} /></label>
}
function entryAmount(entry: Entry) {
  if (entry.destination && entry.received) return `+${money(entry.received, entry.destination)}`
  return `${isCredit(entry.kind) ? '+' : '−'}${money(entry.amount, entry.currency)}`
}
const date = (value: string) => new Date(value).toLocaleDateString('en-NG', { dateStyle: 'medium' })

export default function Korva() {
  const [view, setView] = useState('welcome')
  const [trail, setTrail] = useState<string[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [demo, setDemo] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [showBalance, setShowBalance] = useState(true)
  const [currency, setCurrency] = useState<Currency>('NGN')
  const [account, setAccount] = useState<Currency>('NGN')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('Bank account')
  const [filter, setFilter] = useState('All')
  const [kind, setKind] = useState<Kind>('Send')
  const [recipient, setRecipient] = useState('')
  const [biller, setBiller] = useState('')
  const [number, setNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [from, setFrom] = useState<Currency>('NGN')
  const [to, setTo] = useState<Currency>('USD')
  const [draft, setDraft] = useState<Entry | null>(null)
  const [selected, setSelected] = useState<Entry | null>(null)
  const [signup, setSignup] = useState({ email: '', phone: '', name: '' })
  const [code, setCode] = useState('')
  const [recovery, setRecovery] = useState('')
  const [document, setDocument] = useState<{ title: string; total: string; description: string } | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [checking, setChecking] = useState(true)
  const heading = useRef<HTMLElement>(null)
  const refocus = useRef(false)
  const inFlight = useRef(false)

  const clear = () => { setError(''); setNotice(''); setQuery('') }
  const switchTo = (next: string) => { refocus.current = true; setView(next); clear() }
  const go = (next: string) => { if (next === view) return; setTrail(v => [...v, view]); switchTo(next) }
  const root = (next: string) => { setTrail([]); switchTo(next) }
  const back = () => { switchTo(trail.at(-1) ?? (profile ? 'Home' : 'welcome')); setTrail(v => v.slice(0, -1)) }
  useEffect(() => { if (refocus.current) { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); refocus.current = false } }, [view])
  useEffect(() => {
    const controller = new AbortController()
    fetch(endpoint, { cache: 'no-store', signal: controller.signal }).then(async r => {
      if (!r.ok) throw Error()
      return r.json()
    }).then(result => { if (result.profile) { setProfile(result.profile); setEntries(result.entries); setView('Home') } })
      .catch(() => { if (!controller.signal.aborted) setNotice('Could not restore your session. You can log in or explore the demo.') })
      .finally(() => { if (!controller.signal.aborted) setChecking(false) })
    return () => controller.abort()
  }, [])

  async function perform(work: () => Promise<void>) {
    if (inFlight.current) return
    inFlight.current = true; setBusy(true); setError('')
    try { await work() } catch (e) { setError(e instanceof Error ? e.message : 'Please try again.') }
    finally { inFlight.current = false; setBusy(false) }
  }
  async function call(action: string, data: object = {}) {
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, action }) })
    const result = await r.json()
    if (!r.ok) throw Error(result.error || 'Something went wrong. Please try again.')
    return result
  }
  const submit = (fn: (data: FormData) => void) => (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setError(''); fn(new FormData(event.currentTarget)) }
  const text = (data: FormData, key: string) => String(data.get(key) ?? '')
  const logIn = (action: 'login' | 'signup', data: object) => perform(async () => {
    const result = await call(action, data); setDemo(false); setProfile(result.profile); setEntries(result.entries); setRecovery(''); root(action === 'signup' ? 'all-set' : 'Home')
  })
  const startDemo = () => { setDemo(true); setEntries(historyDemo()); setProfile(guest); root('Home') }
  const save = (data: Partial<Profile>, next?: string) => perform(async () => {
    if (demo) setProfile(v => v ? { ...v, ...data } : v)
    else setProfile((await call('profile', data)).profile)
    if (next) root(next)
    setNotice('Changes saved.')
  })
  const totals = balances(demo ? entries.filter(e => !e.reference.startsWith('sample-')) : entries)
  const totalIn = Math.round(currencies.reduce((s, c) => s + totals[c] * rates[c], 0) / rates[currency])
  const displayMoney = (value: number, cur: Currency) => showBalance ? money(value, cur) : '••••••'
  const greeting = (() => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening' })()
  const matches = (...values: string[]) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  const pick = (value: string) => { setRecipient(value); go('amount') }
  const start = (type: string) => {
    setAmount(''); setRecipient(''); setMode('Bank account'); setFrom(type === 'Convert' ? 'USD' : 'NGN'); setTo(type === 'Convert' ? 'NGN' : 'USD')
    if (type === 'Get paid') { go('get-paid'); return }
    setKind(type as Kind); go(type === 'Send' ? 'send' : 'amount')
  }
  const pay = (type: Kind, provider = '', identifier = '') => {
    setKind(type); setBiller(provider || providers[type]?.[0] || ''); setNumber(identifier); setFrom('NGN'); setAmount(''); go('payment')
  }
  const prepare = (target: string, raw = amount) => {
    const cents = magnitude(raw)
    if (cents < 1 || cents > 100000000) { setError('Enter an amount from 0.01 to 1,000,000.00.'); return }
    if (kind === 'Convert' && from === to) { setError('Choose two different currencies.'); return }
    const received = kind === 'Convert' ? Math.round(cents * rates[from] / rates[to]) : undefined
    if (received === 0) { setError('Amount is too small to convert.'); return }
    setDraft({ reference: crypto.randomUUID(), kind, target, currency: from, amount: cents, destination: kind === 'Convert' ? to : undefined, received, createdAt: new Date().toISOString() })
    go('review')
  }
  const confirm = (passcode = '') => void perform(async () => {
    if (!draft) return
    if (draft.kind === 'Send' && passcode !== '1234') { setError('That passcode does not match. Use the demo passcode 1234.'); return }
    if (!isCredit(draft.kind) && draft.amount > totals[draft.currency]) {
      go('failure'); setError('Insufficient demo balance. No money was moved.'); return
    }
    if (demo) setEntries(prev => prev.some(e => e.reference === draft.reference) ? prev : [draft, ...prev])
    else {
      try {
        const result = await call('transaction', { ...draft, passcode })
        setEntries(result.entries)
      } catch (e) {
        go('failure'); setError(e instanceof Error ? e.message : 'The transaction could not be verified.'); return
      }
    }
    setSelected(draft); go('success')
  })
  const details = (entry: Entry) => { setSelected(entry); go('details') }
  const clipboard = (value: string, label: string) => void perform(async () => { await navigator.clipboard.writeText(value); setNotice(`${label} copied.`) })
  function download(filename: string, contents: string) {
    const url = URL.createObjectURL(new Blob([contents], { type: 'text/plain' }))
    const link = window.document.createElement('a'); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Download ready.')
  }
  const transactionList = (list: Entry[]) => list.length ? <Rows>{list.map(row => <Row key={row.reference} title={row.kind === 'Convert' ? 'Converted' : row.kind} detail={row.target} icon={glyph(isCredit(row.kind) ? '40ecf' : row.kind === 'Convert' ? '303bb' : row.kind === 'Airtime' ? '2a262' : row.kind === 'Send' ? 'c0484' : '11ff8')} right={<strong className="font-display text-sm sm:text-base">{entryAmount(row)}</strong>} onClick={() => details(row)} />)}</Rows> : <p className={`${panel} p-5 ${sub}`}>No transactions to show.</p>
  const currencySelect = (label: string, value: Currency, change: (value: Currency) => void) => <Field label={label}><select className={input} value={value} onChange={e => change(e.target.value as Currency)}>{currencies.map(c => <option key={c}>{c}</option>)}</select></Field>
  const amountField = <Field label="Amount"><input className={input} inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" required /></Field>
  const toggle = (label: string, value: boolean, callback: () => void) => <label className="flex min-h-14 items-center justify-between gap-4 px-5"><span>{label}</span><input type="checkbox" checked={value} onChange={callback} disabled={busy} className="size-5 accent-indigo" /></label>
  const sheet = (title: string, body: ReactNode, description?: string) => <><h1 className="font-display text-[28px] leading-[34px] font-bold tracking-[-.25px]">{title}</h1>{description && <p className="text-muted">{description}</p>}{body}</>
  const reviewRows = (entry: Entry) => <dl className={`${panel} grid gap-4 p-5`}>{[['Type', entry.kind], ['To', entry.target], ['Amount', money(entry.amount, entry.currency)], ...(entry.destination && entry.received ? [['You receive', money(entry.received, entry.destination)]] : []), ['Fee', money(0, entry.currency)]].map(([label, val]) => <div className="flex justify-between gap-4" key={label}><dt className={sub}>{label}</dt><dd className="min-w-0 break-words text-right font-mediumface font-medium">{val}</dd></div>)}</dl>
  let content: ReactNode
  if (view === 'welcome' || view === 'welcome2') {
    const first = view === 'welcome'
    content = <div className="flex min-h-[calc(100dvh-48px)] flex-col">
      <div className="flex justify-end"><button className="min-h-11 px-1 text-muted" onClick={() => root('signup')}>Skip</button></div>
      <div className="my-auto grid gap-6 py-6">
        {first ? <div className={`${panel} p-5`}><div className="flex justify-between gap-2 text-sm"><span className="text-muted">Foreign accounts</span><span className="text-indigo">Ready to receive</span></div><div className="mt-4 divide-y divide-line">
          {(['USD', 'EUR', 'GBP'] as const).map((c, i) => <div className="flex min-h-[74px] items-center gap-3" key={c}><Flag currency={c} large /><div className="flex-1"><p className="font-mediumface font-medium">{c}</p><p className={sub}>{currencyNames[c]}</p></div><strong className="font-display font-bold">{money([125000, 42000, 31000][i], c)}</strong></div>)}
        </div></div> : <div className={`${panel} grid grid-cols-4 gap-3 px-3 py-8 text-center`}>{billers.slice(0, 4).map(([label, icon]) => <div key={label} className="flex flex-col items-center gap-3 text-sm"><span className="grid size-12 place-items-center rounded-2xl bg-cloud">{glyph(icon)}</span>{label}</div>)}</div>}
        <div><h1 className="font-display text-[28px] font-bold leading-[34px] tracking-[-.25px]">{first ? 'Get paid from anywhere.' : 'Pay bills and spend with ease.'}</h1><p className="mt-3 leading-6 text-muted">{first ? "Receive dollars, euros and pounds, then turn them into naira when you're ready." : 'Airtime, data, electricity and a virtual card, all in one place.'}</p></div>
      </div>
      <div className="grid gap-3"><div className="flex justify-center gap-2" aria-label={`Step ${first ? 1 : 2} of 2`}><span className={`h-2 rounded-full ${first ? 'w-6 bg-ink' : 'w-2 bg-line'}`} /><span className={`h-2 rounded-full ${first ? 'w-2 bg-line' : 'w-6 bg-ink'}`} /></div><Button busy={checking} onClick={() => first ? go('welcome2') : root('signup')}>{first ? 'Next' : 'Get started'}</Button>{!first && <button className={simple} onClick={() => root('login')}>I already have an account</button>}</div>
    </div>
  } else if (view === 'signup') {
    content = sheet("Let's get you started.", <form className="grid gap-5" onSubmit={submit(f => { setSignup({ name: text(f, 'name').trim(), email: text(f, 'email').trim(), phone: text(f, 'phone').replace(/[\s()-]/g, '') }); setCode(''); go('verify') })}>
      <Field label="Full name"><input name="name" className={input} required minLength={2} maxLength={80} autoComplete="name" defaultValue={signup.name} /></Field>
      <Field label="Phone number"><input name="phone" className={input} type="tel" autoComplete="tel" placeholder="+234 703 272 3313" pattern="[+]?[0-9 ]{10,18}" required defaultValue={signup.phone} /></Field>
      <Field label="Email address"><input name="email" className={input} type="email" autoComplete="email" required defaultValue={signup.email} /></Field>
      <p className={sub}>This demo does not send SMS or connect to a bank. Use sample information.</p><Button>Continue</Button>
      <button type="button" className={simple} onClick={() => root('login')}>Already have an account? Log in</button><button type="button" className={simple} onClick={startDemo}>Explore without an account</button>
    </form>)
  } else if (view === 'verify') {
    content = sheet('Verify your number', <form className="grid gap-5" onSubmit={submit(() => code === '123456' ? go('password') : setError('That code does not match. Use the demo code below.'))}><Field label="6-digit code"><input className={`${input} tracking-[.35em]`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /></Field><div className={`${panel} p-4 text-sm`}>Demo verification code: <strong>123456</strong></div><Button>Verify number</Button><button type="button" className={simple} onClick={() => { setCode(''); setNotice('Your demo code is 123456. No SMS was sent.') }}>Resend code</button></form>, `Confirm the number ${signup.phone} using the demo code.`)
  } else if (view === 'password' || view === 'reset') {
    const reset = view === 'reset'
    content = sheet(reset ? 'Reset password' : 'Create your password.', <form className="grid gap-5" onSubmit={submit(f => {
      const password = text(f, 'password')
      if (password !== text(f, 'confirm')) { setError('The passwords do not match.'); return }
      if (reset) void perform(async () => { await call('reset', { password, token: text(f, 'token') }); root('login'); setNotice('Password changed. You can now log in.') })
      else void logIn('signup', { ...signup, code, password })
    })}>{reset && <Field label="Recovery code"><input className={input} name="token" required maxLength={300} /></Field>}<Password min={8} /><Password name="confirm" label="Confirm password" min={8} /><Button busy={busy}>{reset ? 'Reset password' : 'Create account'}</Button></form>, reset ? 'Use the one-time recovery code you saved in Security. No recovery email is sent in this demo.' : 'Use at least 8 characters. You’ll use this password to log in to KORVA.')
  } else if (view === 'login') {
    content = sheet('Welcome back.', <form className="grid gap-5" onSubmit={submit(f => void logIn('login', { email: text(f, 'email'), password: text(f, 'password') }))}><Field label="Email address"><input className={input} name="email" type="email" autoComplete="email" required /></Field><Password /><button type="button" className={`${simple} justify-self-end`} onClick={() => go('reset')}>Forgot password?</button><Button busy={busy}>Log in</Button><button type="button" className={simple} onClick={() => root('signup')}>New to KORVA? Create an account</button><button type="button" className={simple} onClick={startDemo}>Explore without an account</button></form>)
  } else if (view === 'all-set') {
    content = sheet('You’re all set.', <><Rows><Row title="Get paid in dollars" detail="View your US account details" onClick={() => { setAccount('USD'); go('account') }} /><Row title="Add money" detail="Fund your naira balance" onClick={() => start('Add money')} /><Row title="Create a virtual card" detail="Spend online in USD" onClick={() => go('create-card')} /></Rows><Button onClick={() => root('Home')}>Go to Home</Button></>, 'Your KORVA demo account is ready.')
  } else if (!profile) {
    content = sheet('Log in to continue', <Button onClick={() => root('login')}>Log in</Button>)
  } else if (view === 'Home') {
    content = <>
      <header className="flex min-h-11 items-center gap-3"><button aria-label="Open profile" className={`${panel} grid size-11 shrink-0 place-items-center !rounded-full text-sm font-semibold`} onClick={() => root('More')}>{initials(profile.name)}</button><h1 className="min-w-0 flex-1 font-display text-xl font-bold tracking-[-.25px]">{greeting}, {profile.name.split(' ')[0]}</h1><button aria-label="Notifications" className={`${panel} grid size-11 shrink-0 place-items-center !rounded-full`} onClick={() => go('notifications')}>{glyph('1f594')}</button></header>
      <div className="grid gap-6 md:grid-cols-2 md:items-start"><div className="grid gap-6">
        <section className="rounded-[20px] bg-ink p-5 text-cloud"><div className="flex items-center justify-between"><span className="text-sm">Total balance</span><button className="-mr-2 -mt-2 grid size-11 place-items-center" aria-label={showBalance ? 'Hide balance' : 'Show balance'} aria-pressed={!showBalance} onClick={() => setShowBalance(v => !v)}>{glyph('902a3')}</button></div>
          <p className="my-2 break-words font-balance text-[clamp(27px,10vw,42px)] font-extrabold leading-[1.2]">{displayMoney(totalIn, currency)}</p>
          <div className="mt-3 flex flex-wrap gap-1">{currencies.map(c => <button key={c} aria-pressed={currency === c} onClick={() => setCurrency(c)} className={`flex min-h-11 items-center gap-1 rounded-full px-2 text-sm min-[370px]:gap-2 ${currency === c ? 'bg-volt text-ink' : 'text-cloud'}`}><Flag currency={c} />{c}</button>)}</div>
        </section>
        <div className="grid grid-cols-4 gap-1 text-center">{quick.map(([label, icon]) => <button key={label} onClick={() => start(label)} className="flex min-w-0 flex-col items-center gap-2 text-sm"><span className={`${panel} grid size-14 place-items-center !rounded-full`}>{glyph(icon)}</span>{label}</button>)}</div>
        <section className="grid gap-1"><Section title="My accounts" action={() => root('Accounts')} /><div className="-mr-5 flex snap-x gap-3 overflow-x-auto pr-5 pb-1 md:mr-0 md:pr-0">{currencies.map(c => <button className={`${panel} min-w-[146px] snap-start p-5 text-left`} key={c} onClick={() => { setAccount(c); go('account') }}><span className={`flex items-center gap-2 ${sub}`}><Flag currency={c} />{c}</span><strong className="mt-3 block font-display font-bold">{displayMoney(totals[c], c)}</strong></button>)}</div></section>
      </div><section className="grid gap-1"><Section title="Recent activity" action={() => { setFilter('All'); go('Activity') }} />{transactionList(entries.slice(0, 4))}</section></div>
    </>
  } else if (view === 'Accounts') {
    content = sheet('Your accounts', <Rows>{currencies.map(c => <Row key={c} title={c} detail={currencyNames[c]} icon={<Flag currency={c} />} right={<strong>{displayMoney(totals[c], c)}</strong>} onClick={() => { setAccount(c); go('account') }} />)}</Rows>, 'Local and foreign accounts, all in one place.')
  } else if (view === 'account') {
    const number = `DEMO-${account}-4821`
    content = sheet(`${account} account`, <><div className="rounded-[20px] bg-ink p-5 text-cloud"><p>{currencyNames[account]}</p><strong className="font-display text-3xl">{displayMoney(totals[account], account)}</strong></div><Rows><Row title="Account number" detail={number} right={<span className="text-sm text-indigo">Copy</span>} onClick={() => clipboard(number, 'Demo account number')} /></Rows><Button onClick={() => { start('Add money'); setFrom(account) }}>Add demo money</Button>{transactionList(entries.filter(e => e.currency === account || e.destination === account))}</>, 'Demo account details — not valid for bank transfers.')
  } else if (view === 'send') {
    content = sheet('Who are you sending to?', <><Search value={query} set={setQuery} placeholder="Name, bank, or account number" /><div className="grid grid-cols-2 gap-2">{['Bank account', 'KORVA user'].map(type => <button className={`${panel} min-h-11 !rounded-full text-sm ${mode === type ? '!border-volt !bg-volt' : ''}`} key={type} aria-pressed={mode === type} onClick={() => { setMode(type); setQuery('') }}>{type}</button>)}</div><Rows><Row title="New recipient" detail={mode === 'Bank account' ? 'Enter bank details' : 'Enter a KORVA username'} icon={glyph('a17d1')} onClick={() => go('recipient')} /></Rows><p className={sub}>Recent</p>{mode === 'Bank account' && recipients.some(r => matches(...r)) ? <Rows>{recipients.filter(r => matches(...r)).map(([name, info]) => <Row key={name} title={name} detail={info} icon={initials(name)} onClick={() => pick(`${name} — ${info}`)} />)}</Rows> : <p className={sub}>No matching recent recipients.</p>}</>)
  } else if (view === 'recipient') {
    content = sheet('New recipient', <form className="grid gap-4" onSubmit={submit(f => pick(`${text(f, 'recipient').trim()}${mode === 'Bank account' ? ` — ${text(f, 'bank')} · •••• ${text(f, 'number').slice(-4)}` : ''}`))}><Field label={mode === 'Bank account' ? 'Recipient name' : 'Demo KORVA username'}><input className={input} name="recipient" required minLength={2} maxLength={55} /></Field>{mode === 'Bank account' && <><Field label="Bank"><select className={input} name="bank"><option>Access bank</option><option>GTB</option><option>Partner bank</option></select></Field><Field label="Account number"><input className={input} name="number" required pattern="[0-9]{10}" maxLength={10} inputMode="numeric" /></Field></>}<Button>Continue</Button></form>, 'Use fictional recipient details. No real account will be contacted.')
  } else if (view === 'amount') {
    content = sheet(kind === 'Send' ? 'How much are you sending?' : kind === 'Add money' ? 'Add money' : 'Convert money', <form className="grid gap-5" onSubmit={submit(f => prepare(kind === 'Send' ? recipient : kind === 'Convert' ? `${from} to ${to}` : text(f, 'method')))}>
      {kind === 'Send' && <div className={`${panel} p-4`}>{recipient}</div>}
      {kind === 'Add money' && <Field label="Funding method"><select className={input} name="method"><option>Bank transfer</option><option>Debit card</option><option>Receive from abroad</option></select></Field>}
      {currencySelect(kind === 'Add money' ? 'Add to' : 'Pay from', from, setFrom)}{amountField}{kind === 'Convert' && <>{currencySelect('Convert to', to, setTo)}<p className={`${panel} p-4`}>You receive <strong>{money(Math.round(magnitude(amount) * rates[from] / rates[to]), to)}</strong></p></>}
      <p className={sub}>{kind === 'Add money' ? 'Simulated top-up. No bank or card information is required.' : `Available: ${displayMoney(totals[from], from)}`}</p><Button>Review</Button></form>)
  } else if (view === 'Bills' || view === 'bill-options') {
    content = sheet('Pay bills', <><Search value={query} set={setQuery} placeholder="Search billers" /><div className="grid grid-cols-4 gap-x-1 gap-y-4 text-center">{billers.filter(([label]) => view !== 'bill-options' || label !== 'More').filter(([label]) => matches(label, ...(providers[label] ?? []))).map(([label, icon]) => <button type="button" key={label} className="flex min-w-0 flex-col items-center gap-2 text-sm" onClick={() => label === 'More' ? go('bill-options') : pay(label)}><span className={`${panel} grid size-14 place-items-center`}>{glyph(icon)}</span>{label}</button>)}</div><Section title="Recent billers" />{matches('MTN Airtime') || matches('Ikeja Electric') ? <Rows>{matches('MTN Airtime') && <Row title="MTN Airtime" detail="+234 703 272 3313" icon={glyph('2a262')} onClick={() => pay('Airtime', 'MTN', '2347032723313')} />}{matches('Ikeja Electric') && <Row title="Ikeja Electric" detail="Meter 4501 2298 103" icon={glyph('11ff8')} onClick={() => pay('Electricity', 'Ikeja Electric', '45012298103')} />}</Rows> : <p className={sub}>No matching recent billers.</p>}</>)
  } else if (view === 'payment') {
    const mobile = kind === 'Airtime' || kind === 'Data'
    content = sheet(`${mobile ? 'Buy' : 'Pay'} ${kind.toLowerCase()}`, <form className="grid gap-5" onSubmit={submit(f => prepare(`${biller} · ${number.replace(/\D/g, '')}`, kind === 'Data' ? text(f, 'plan') : amount))}>
      <Field label={mobile ? 'Network' : `${kind} provider`}><select className={input} value={biller} onChange={e => setBiller(e.target.value)}>{providers[kind]?.map(p => <option key={p}>{p}</option>)}</select></Field>
      <Field label={mobile ? 'Phone number' : kind === 'Electricity' ? 'Meter number' : 'Customer number'}><input className={input} inputMode="numeric" pattern={mobile ? '[+]?[0-9]{10,15}' : '[0-9]{6,16}'} value={number} onChange={e => setNumber(e.target.value.replace(/[^\d+]/g, ''))} required maxLength={16} /></Field>
      {kind === 'Data' ? <Field label="Data plan"><select className={input} name="plan"><option value="500">1 GB · ₦500</option><option value="1000">2 GB · ₦1,000</option><option value="2500">5 GB · ₦2,500</option></select></Field> : amountField}
      {kind === 'Airtime' && <div className="flex flex-wrap gap-2">{['500', '1000', '2000', '5000'].map(v => <button type="button" className={`${panel} min-h-11 px-3 text-sm ${amount === v ? '!bg-volt' : ''}`} key={v} aria-pressed={amount === v} onClick={() => setAmount(v)}>₦{Number(v).toLocaleString('en-NG')}</button>)}</div>}
      <p className={sub}>Pay from NGN · {displayMoney(totals.NGN, 'NGN')} available</p><Button>Review payment</Button></form>)
  } else if (view === 'review' && draft) {
    content = sheet('Review', <>{reviewRows(draft)}<Button onClick={() => go('confirm')}>Continue to confirmation</Button><button className={simple} onClick={back}>Edit</button></>)
  } else if (view === 'confirm' && draft) {
    content = draft.kind === 'Send'
      ? sheet(`Enter your passcode to send ${money(draft.amount, draft.currency)}.`, <form className="grid gap-5" onSubmit={submit(f => confirm(text(f, 'passcode')))}><Field label="4-digit passcode"><input className={`${input} tracking-[.4em]`} name="passcode" type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]{4}" maxLength={4} required /></Field><p className={`${panel} p-4 text-sm`}>Demo passcode: <strong>1234</strong></p><Button busy={busy}>Confirm transfer</Button></form>)
      : sheet('Confirm transaction', <>{reviewRows(draft)}<Button busy={busy} onClick={() => confirm()}>Confirm {money(draft.amount, draft.currency)}</Button></>, 'This transaction uses demo funds only.')
  } else if (view === 'success' || view === 'failure') {
    const success = view === 'success'
    content = <div className="grid min-h-[70dvh] content-center gap-5 text-center"><span aria-hidden className={`mx-auto grid size-20 place-items-center rounded-full text-4xl ${success ? 'bg-volt' : 'bg-white text-red-700'}`}>{success ? '✓' : '!'}</span>{sheet(success ? draft?.kind === 'Send' ? 'Money sent.' : draft?.kind === 'Convert' ? 'Converted!' : draft?.kind === 'Add money' ? 'Money added.' : 'Payment successful.' : 'Transaction not completed.', <><Button onClick={() => success ? root('Home') : back()}>{success ? 'Back to Home' : 'Back to confirmation'}</Button>{success && selected && <button className={simple} onClick={() => details(selected)}>View receipt</button>}</>, success && draft ? `${money(draft.amount, draft.currency)} · ${draft.target}` : undefined)}</div>
  } else if (view === 'Activity') {
    content = sheet('Activity', <><Search value={query} set={setQuery} placeholder="Search transactions" /><div className="flex flex-wrap gap-2">{['All', 'Money in', 'Money out', 'Conversions'].map(k => <button className={`${panel} min-h-11 !rounded-full px-4 text-sm ${k === filter ? '!bg-volt' : ''}`} aria-pressed={k === filter} key={k} onClick={() => setFilter(k)}>{k}</button>)}</div>{transactionList(entries.filter(e => matches(e.kind, e.target, e.reference) && (filter === 'All' || (filter === 'Money in' && isCredit(e.kind)) || (filter === 'Money out' && !isCredit(e.kind) && e.kind !== 'Convert') || (filter === 'Conversions' && e.kind === 'Convert'))))}</>)
  } else if (view === 'details' && selected) {
    content = sheet('Transaction details', <><p className="font-display text-3xl font-bold">{entryAmount(selected)}</p>{reviewRows(selected)}<div className={`${panel} break-all p-5 ${sub}`}>Completed · {date(selected.createdAt)}<br />Reference: {selected.reference}</div><Button onClick={() => download(`korva-${selected.reference}.txt`, `KORVA demo receipt\n${selected.kind}\n${selected.target}\n${entryAmount(selected)}\n${date(selected.createdAt)}\n${selected.reference}`)}>Download receipt</Button><button className={simple} onClick={() => go('Help')}>Report a problem</button></>)
  } else if (view === 'get-paid') {
    content = sheet('Get paid', <><Rows><Row title="Create invoice" detail="Prepare a demo invoice" onClick={() => go('invoice')} /><Row title="Payment link" detail="Create a shareable demo payment summary" onClick={() => go('payment-link')} /><Row title="US account details" detail="View your demo USD account" onClick={() => { setAccount('USD'); go('account') }} /></Rows><Section title="Recent payments" />{transactionList(entries.filter(e => e.kind === 'Client payment'))}</>)
  } else if (view === 'invoice' || view === 'payment-link') {
    const invoice = view === 'invoice'
    content = sheet(invoice ? 'Create invoice' : 'Payment link', <form className="grid gap-4" onSubmit={submit(f => {
      const value = magnitude(text(f, 'price')) * (invoice ? Number(text(f, 'quantity')) : 1)
      if (!value) { setError('Enter a valid price.'); return }
      setDocument({ title: text(f, 'title'), total: money(value, text(f, 'currency') as Currency), description: invoice ? `${text(f, 'item')} × ${text(f, 'quantity')}\nDue ${text(f, 'due')}\n${text(f, 'notes')}` : text(f, 'notes') }); go('document')
    })}><Field label={invoice ? 'Client name' : 'Title'}><input name="title" className={input} required maxLength={80} /></Field>{invoice && <><Field label="Client email"><input name="email" type="email" className={input} required /></Field><Field label="Line item"><input className={input} name="item" required /></Field><Field label="Quantity"><input className={input} name="quantity" type="number" defaultValue="1" min="1" max="1000" required /></Field><Field label="Due date"><input className={input} name="due" type="date" required /></Field></>}<Field label="Currency"><select name="currency" className={input} defaultValue="USD">{currencies.map(c => <option key={c}>{c}</option>)}</select></Field><Field label={invoice ? 'Price' : 'Amount'}><input name="price" className={input} inputMode="decimal" required /></Field><Field label="Note"><textarea className={`${input} py-4`} name="notes" maxLength={300} /></Field><Button>{invoice ? 'Preview invoice' : 'Create demo summary'}</Button></form>, 'For demonstration only. This does not collect real payments.')
  } else if (view === 'document' && document) {
    content = sheet('Payment preview', <><div className={`${panel} grid gap-3 p-5`}><strong>{document.title}</strong><p className="whitespace-pre-line">{document.description}</p><p className="font-display text-2xl font-bold">{document.total}</p></div><Button onClick={() => download('korva-demo-payment.txt', `KORVA demo — not payable\n${document.title}\n${document.description}\n${document.total}`)}>Download summary</Button></>)
  } else if (view === 'Cards') {
    content = sheet('Cards', profile.cardName ? <><div className="grid min-h-48 content-between rounded-[20px] bg-indigo p-5 text-white"><strong className="font-display text-xl">KORVA</strong><span>{profile.cardName} · {profile.frozen ? 'Frozen' : 'Virtual card'}</span><span className="tracking-widest">•••• 4821</span></div><Rows><Row title="Card details" detail="View demo card information" onClick={() => go('card-details')} /><Row title="Card controls" detail="Freeze card, spending limit and online payments" onClick={() => go('card-controls')} /></Rows><Section title="Recent card activity" /><p className={`${panel} p-5 ${sub}`}>No card activity yet.</p></> : <><p className={`${panel} p-5 ${sub}`}>You don’t have a demo virtual card yet.</p><Button onClick={() => go('create-card')}>Create virtual card</Button></>)
  } else if (view === 'create-card' || view === 'card-controls') {
    const create = view === 'create-card'
    content = sheet(create ? 'Create virtual card' : 'Card controls', <>{!create && <Rows>{toggle('Freeze card', !!profile.frozen, () => void save({ frozen: !profile.frozen }))}{toggle('Online payments', profile.online !== false, () => void save({ online: profile.online === false }))}</Rows>}<form className="grid gap-4" onSubmit={submit(f => void save({ ...(create ? { cardName: text(f, 'name').trim(), frozen: false, online: true } : {}), limit: Number(text(f, 'limit')) }, 'Cards'))}>{create && <Field label="Card nickname"><input className={input} name="name" required minLength={2} maxLength={40} placeholder="Online shopping" /></Field>}<Field label="Spending limit (USD)"><input className={input} type="number" name="limit" required min={1} max={10000} defaultValue={profile.limit ?? 250} /></Field><Button busy={busy}>{create ? 'Create virtual card' : 'Save limit'}</Button></form>{!create && <button className="min-h-11 text-red-700" onClick={() => go('delete-card')}>Delete card</button>}</>, create ? 'Create a simulated USD virtual card. It can’t make real purchases.' : undefined)
  } else if (view === 'delete-card') {
    content = sheet('Delete virtual card?', <><Button busy={busy} onClick={() => void save({ cardName: null }, 'Cards')}>Delete demo card</Button><button className={simple} onClick={back}>Keep card</button></>)
  } else if (view === 'card-details') {
    content = sheet('Card details', <Rows><Row title={profile.cardName || 'Virtual card'} detail={`USD · Demo card •••• 4821 · ${profile.frozen ? 'Frozen' : 'Active'}`} onClick={() => go('card-controls')} /><Row title="Spending limit" detail={money((profile.limit ?? 250) * 100, 'USD')} onClick={() => go('card-controls')} /></Rows>)
  } else if (view === 'More') {
    content = <><header className="flex items-center justify-between gap-3"><button onClick={() => go('profile')} className="flex min-w-0 items-center gap-4 text-left" aria-label="Edit profile"><span className={`${panel} grid size-14 shrink-0 place-items-center !rounded-full font-display text-xl font-bold`}>{initials(profile.name)}</span><span className="min-w-0"><span className="block break-words font-display text-xl font-bold">{profile.name}</span><span className={sub}>{profile.phone}</span></span></button><span className={`${panel} shrink-0 !rounded-full px-3 py-1.5 text-sm`}><span aria-hidden className="mr-1 inline-block size-2 rounded-full border border-ink bg-volt" />Demo</span></header>
      <Rows>{[['Security', 'Password and recovery', '36cee'], ['Limits', 'Daily and monthly limits', '5ef43'], ['Notifications', 'Alerts and updates', '1f594'], ['Statements', 'Account summaries', '24dce'], ['Help', 'FAQs and support', '54a9f']].map(([label, detail, icon]) => <Row key={label} title={label} detail={detail} icon={glyph(icon)} onClick={() => go(label === 'Notifications' ? 'notifications' : label)} />)}</Rows>
      <button className="min-h-11 text-red-700" disabled={busy} onClick={() => void perform(async () => { if (!demo) await call('logout'); setProfile(null); setEntries([]); setDemo(false); setRecovery(''); setDraft(null); setSelected(null); setShowBalance(true); root('login') })}>{busy ? 'Please wait…' : 'Log out'}</button></>
  } else if (view === 'profile') {
    content = sheet('Edit profile', <form className="grid gap-4" onSubmit={submit(f => void save({ name: text(f, 'name').trim(), phone: text(f, 'phone').replace(/[\s()-]/g, '') }, 'More'))}><Field label="Full name"><input className={input} name="name" defaultValue={profile.name} required minLength={2} maxLength={80} /></Field><Field label="Phone number"><input className={input} type="tel" name="phone" defaultValue={profile.phone} pattern="[+]?[0-9]{10,15}" required /></Field><Field label="Email address"><input className={input} value={profile.email} readOnly /></Field><Button busy={busy}>Save profile</Button></form>)
  } else if (view === 'notifications') {
    content = sheet('Notifications', <><Rows>{toggle('Activity alerts', profile.notifications !== false, () => void save({ notifications: profile.notifications === false }))}</Rows>{profile.notifications !== false ? transactionList(entries.slice(0, 5)) : <p className={`${panel} p-5 ${sub}`}>Activity alerts are turned off.</p>}</>)
  } else if (view === 'Security') {
    content = sheet('Security', demo ? <p className={`${panel} p-5 ${sub}`}>You’re exploring without an account. No password or recovery code is stored.</p> : <><p className={sub}>Generate a one-time recovery code and save it somewhere private. It replaces any previous code and expires after 30 days.</p><Button busy={busy} onClick={() => void perform(async () => { setRecovery((await call('recovery')).token); setNotice('Recovery code generated.') })}>Generate recovery code</Button>{recovery && <div className={`${panel} break-all p-5`}><p>{recovery}</p><button onClick={() => clipboard(recovery, 'Recovery code')} className={simple}>Copy recovery code</button></div>}</>)
  } else if (view === 'Limits') {
    content = sheet('Limits', <Rows><Row title="Demo transaction limit" detail="Up to 1,000,000.00 in the selected currency per transaction, subject to available balance" onClick={() => go('Activity')} /><Row title="Virtual card limit" detail={money((profile.limit ?? 250) * 100, 'USD')} onClick={() => go(profile.cardName ? 'card-controls' : 'create-card')} /></Rows>)
  } else if (view === 'Statements') {
    content = sheet('Statements', <><p className={sub}>Download a summary of the demo transactions on this account.</p><Button onClick={() => download('korva-demo-statement.txt', ['KORVA demo statement', ...entries.map(e => `${date(e.createdAt)} — ${e.kind} — ${e.target} — ${entryAmount(e)}`)].join('\n'))}>Download statement</Button><button className={simple} onClick={() => go('Activity')}>View activity</button></>)
  } else {
    const faq = [['Is this real money?', 'No. KORVA here is a demo, with simulated balances, transfers, cards and bill payments.'], ['Why did my payment fail?', 'Check your available balance and the amount on the confirmation screen. A failed transaction does not debit your balance.'], ['How do I recover my password?', 'Use Forgot password with a recovery code saved from Security. The demo does not send recovery email.'], ['Where can I find a receipt?', 'Open a transaction from Activity and select Download receipt.']]
    content = sheet('How can we help?', <><Search value={query} set={setQuery} placeholder="Search help" /><Section title="Common questions" /><div className={`${panel} divide-y divide-line`}>{faq.filter(item => matches(...item)).map(([q, a]) => <details className="px-5" key={q}><summary className="min-h-11 cursor-pointer py-4 font-mediumface font-medium">{q}</summary><p className={`pb-4 ${sub}`}>{a}</p></details>)}{!faq.some(item => matches(...item)) && <p className={`p-5 ${sub}`}>No matching questions.</p>}</div></>)
  }
  const nav = tabs.some(([name]) => name === view)
  const showBack = !nav && !['welcome', 'welcome2', 'all-set'].includes(view)
  return <div className="min-h-dvh bg-cloud font-body text-ink">
    <main tabIndex={-1} ref={heading} className={`mx-auto grid w-full content-start gap-5 px-5 pt-6 outline-none ${view === 'Home' ? 'max-w-6xl' : 'max-w-xl'} ${nav ? 'pb-28' : 'pb-6'}`} aria-label="KORVA">
      {showBack && <button aria-label="Back" onClick={back} className={`${panel} grid size-11 place-items-center !rounded-full`}>{glyph('5c079')}</button>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-line bg-white p-3 text-sm text-indigo">{notice}</p>}
      {content}
    </main>
    {nav && <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]" aria-label="Main navigation"><div className="mx-auto grid max-w-6xl grid-cols-5 px-2 pt-2 pb-3">{tabs.map(([name, icon]) => <button key={name} aria-current={view === name ? 'page' : undefined} onClick={() => root(name)} className={`flex min-h-12 flex-col items-center gap-1 text-sm ${view === name ? 'text-ink' : 'text-muted'}`}><span className={`grid h-8 w-14 max-w-full place-items-center rounded-full ${view === name ? 'bg-volt' : ''}`}>{glyph(view === name && name === 'Home' ? 'e38df' : icon)}</span>{name}</button>)}</div></nav>}
  </div>
}
