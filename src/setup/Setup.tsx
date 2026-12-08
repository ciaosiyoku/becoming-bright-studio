import { useState } from 'react'
import { addChild, ageOf, COLOURS, newChild } from '@/app/state'
import { useStore } from '@/app/store'
import { useLang, useT } from '@/i18n'
import type { PinHash } from '@/parent/pin'
import { ChoosePin, RecoveryDetails } from '@/parent/PinScreens'
import { LanguagePicker } from '@/shared/LanguagePicker'
import './Setup.css'

/** First start: the child's name and colour, then the family PIN (with its recovery code, shown once). */
export function Setup() {
  const T = useT()
  const { update } = useStore()
  const [child, setChild] = useState<ChildInfo | null>(null)
  const [pins, setPins] = useState<{ pin: PinHash; recovery: PinHash } | null>(null)
  if (!child)
    return (
      <main className="setup">
        <section className="card setup-card">
          <LanguagePicker />
          <img src={`${import.meta.env.BASE_URL}icons/icon.svg`} alt="" width={112} height={112} />
          <h1>{T.appName}</h1>
          <p className="tagline">{T.tagline}</p>
          <p>{T.setup.welcome}</p>
          <ChildForm submit={T.setup.next} onDone={setChild} />
        </section>
      </main>
    )
  if (!pins)
    return (
      <main className="setup">
        <ChoosePin title={T.setup.pinTitle} note={T.setup.pinText} onClose={() => setChild(null)} onDone={(pin, recovery) => setPins({ pin, recovery })} />
      </main>
    )
  return (
    <main className="setup">
      <RecoveryDetails
        onDone={(recoveryEmail, secretWord) => {
          const c = newChild(child.name, child.colour, undefined, null, child.born)
          update((s) => addChild({ ...s, family: { ...s.family, ...pins, recoveryEmail, secretWord } }, c))
        }}
      />
    </main>
  )
}

/** After starting again from a backup (which holds no PIN): choose a new PIN before anything else. */
export function NeedPin() {
  const { update } = useStore()
  const [pins, setPins] = useState<{ pin: PinHash; recovery: PinHash } | null>(null)
  return (
    <main className="setup">
      {pins ? (
        <RecoveryDetails onDone={(recoveryEmail, secretWord) => update((s) => ({ ...s, family: { ...s.family, ...pins, recoveryEmail, secretWord } }))} />
      ) : (
        <ChoosePin onDone={(pin, recovery) => setPins({ pin, recovery })} />
      )}
    </main>
  )
}

export interface ChildInfo {
  name: string
  colour: string
  /** Month and year of birth, "2019-05". */
  born: string | null
}

/** A child's first name, age and colour (setup, and adding a child on the grown-ups' screen). */
export function ChildForm({ submit, onDone }: { submit: string; onDone: (child: ChildInfo) => void }) {
  const T = useT()
  const [name, setName] = useState('')
  const [born, setBorn] = useState<string | null>(null)
  const [colour, setColour] = useState<string>(COLOURS[0])
  return (
    <div className="child-form">
      <h2>{T.setup.childTitle}</h2>
      <label className="field">
        <span>{T.setup.nameLabel}</span>
        <input value={name} maxLength={24} placeholder={T.setup.namePlaceholder} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="field">
        <span>{T.setup.age}</span>
        <BirthPicker born={born} onBorn={setBorn} />
      </div>
      <div className="field">
        <span>{T.setup.colour}</span>
        <div className="colours">
          {COLOURS.map((c) => (
            <button key={c} className={`colour ${c === colour ? 'on' : ''}`} style={{ background: c }} onClick={() => setColour(c)} aria-label={c} aria-pressed={c === colour} />
          ))}
        </div>
      </div>
      <button className="big" disabled={born === null} onClick={() => onDone({ name, colour, born })}>
        {submit}
      </button>
    </div>
  )
}

/** Youngest and oldest ages offered (the skills are for 4 to 12; a little room either side). */
const YOUNGEST = 3
const OLDEST = 13

/**
 * The child's month and year of birth, as two lists: the age is worked out from it and grows by itself (state.ts:
 * ageOf), and it decides which skills and stories they see. Calls onBorn ("2019-05") once both are chosen.
 */
export function BirthPicker({ born, onBorn }: { born: string | null | undefined; onBorn: (born: string) => void }) {
  const T = useT()
  const lang = useLang()
  const [year, setYear] = useState(born?.slice(0, 4) ?? '')
  const [month, setMonth] = useState(born?.slice(5, 7) ?? '')
  const now = new Date()
  const years = Array.from({ length: OLDEST - YOUNGEST + 1 }, (_, i) => String(now.getFullYear() - YOUNGEST - i))
  const monthName = new Intl.DateTimeFormat(lang, { month: 'long' })
  const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), name: monthName.format(new Date(2020, i, 15)) }))
  const choose = (y: string, m: string) => {
    setYear(y)
    setMonth(m)
    if (y && m) onBorn(`${y}-${m}`)
  }
  const age = year && month ? ageOf({ born: `${year}-${month}`, age: null }, now) : null
  return (
    <span className="birth">
      <select value={month} onChange={(e) => choose(year, e.target.value)} aria-label={T.setup.month}>
        <option value="">{T.setup.month}</option>
        {months.map((m) => (
          <option key={m.value} value={m.value}>
            {m.name}
          </option>
        ))}
      </select>
      <select value={year} onChange={(e) => choose(e.target.value, month)} aria-label={T.setup.year}>
        <option value="">{T.setup.year}</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      {age !== null && <span className="muted">{T.setup.ageNow(age)}</span>}
    </span>
  )
}
