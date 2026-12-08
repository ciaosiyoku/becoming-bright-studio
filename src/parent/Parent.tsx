import { ArrowLeft, ArrowRight } from 'lucide-react'
import { type ChangeEvent, type CSSProperties, useRef, useState } from 'react'
import { addChild, newChild, removeChild, updateChild } from '@/app/state'
import { useStore } from '@/app/store'
import { BackupError, backupDue, makeBackup, parseBackup, saveBackupFile } from '@/data/backup'
import { LANGS, useLang, useT } from '@/i18n'
import { SKILLS, SUBJECT_EMOJI, SUBJECTS } from '@/skills/index'
import type { Subject } from '@/skills/types'
import { accessOf } from '@/app/access'
import { type Access, type ItemId, ITEM_IDS, ITEMS } from '@/app/items'
import { Emoji } from '@/shared/Emoji'
import { runningVersion, updateNow } from '@/shared/autoUpdate'
import { NO_LOCK } from './pin'
import { LanguagePicker } from '@/shared/LanguagePicker'
import { playSound } from '@/shared/sounds'
import { speak, VOICE_NAMES, VOICE_OPTIONS, useVoicePlan, type VoiceOption } from '@/shared/speak'
import { BirthPicker, ChildForm } from '@/setup/Setup'
import { CHECK_OPTIONS, checksOf, passOf } from '@/lesson/session'
import { ChoosePin, RecoveryDetails } from './PinScreens'
import { ReportCard } from './ReportCard'
import './Parent.css'

type Section = 'reports' | 'children' | 'access' | 'language' | 'voice' | 'sounds' | 'backup' | 'pin' | 'update'

/** Each section's picture and colours (like the subject cards on the Learn tab). */
const LOOK: Record<Section, { emoji: string; colour: string; soft: string }> = {
  reports: { emoji: 'chart', colour: 'var(--sky)', soft: 'var(--sky-soft)' },
  children: { emoji: 'girl', colour: 'var(--peach)', soft: 'var(--peach-soft)' },
  access: { emoji: 'key', colour: 'var(--sun)', soft: 'var(--amber-soft)' },
  language: { emoji: 'globe', colour: 'var(--mint)', soft: 'var(--mint-soft)' },
  voice: { emoji: 'speech', colour: 'var(--lilac)', soft: 'var(--lilac-soft)' },
  sounds: { emoji: 'music', colour: 'var(--accent)', soft: 'var(--accent-soft)' },
  backup: { emoji: 'memo', colour: 'var(--peach)', soft: 'var(--peach-soft)' },
  pin: { emoji: 'locked', colour: 'var(--red)', soft: 'var(--red-soft)' },
  update: { emoji: 'sparkles', colour: 'var(--sky)', soft: 'var(--sky-soft)' },
}
const ORDER: Section[] = ['reports', 'children', 'access', 'language', 'voice', 'sounds', 'backup', 'pin', 'update']

/**
 * Settings (behind the PIN), in the style of the Learn tab: one card per section, each with its picture, name and
 * what it is set to now; a card opens its section, and Back goes to the cards, then out. A section that needs a
 * look (a backup is due, the recovery details are missing) has an amber ring.
 */
export function Parent({ onClose }: { onClose: () => void }) {
  const T = useT()
  const lang = useLang()
  const { state } = useStore()
  const [open, setOpen] = useState<Section | null>(null)
  const [now] = useState(Date.now)
  const top = useRef<HTMLElement>(null)
  const go = (section: Section | null) => {
    setOpen(section)
    top.current?.scrollTo({ top: 0 })
  }
  const f = state.family
  const title: Record<Section, string> = {
    reports: T.parent.reports,
    children: T.parent.children,
    access: T.parent.accessTitle,
    language: T.language.label,
    voice: T.parent.voice,
    sounds: T.parent.soundsTitle,
    backup: T.parent.backup,
    pin: T.parent.security,
    update: T.parent.updateTitle,
  }
  const status: Record<Section, string> = {
    reports: state.children.map((c) => c.name || '?').join(', '),
    children: state.children.map((c) => c.name || '?').join(', '),
    access: T.parent.earnShort(f.rewards.minutesPerLesson, f.rewards.maxPerDay),
    language: LANGS.find((l) => l.id === lang)?.name ?? '',
    voice: f.voice === 'off' ? T.parent.voiceOff : VOICE_NAMES[f.voice],
    sounds: `${T.parent.sounds}: ${f.sounds ? T.common.on : T.common.off}`,
    backup: state.lastBackupAt ? T.parent.lastBackup(new Date(state.lastBackupAt).toLocaleDateString()) : T.parent.never,
    pin: !f.recoveryEmail || !f.secretWord ? T.recovery.detailsMissing : '',
    update: T.parent.version(runningVersion()),
  }
  const due: Partial<Record<Section, boolean>> = { backup: backupDue(state, now), pin: !f.recoveryEmail || !f.secretWord }
  const look = (s: Section) => ({ '--subject': LOOK[s].colour, '--subject-soft': LOOK[s].soft }) as CSSProperties
  return (
    <main className="parent" ref={top}>
      <header className="settings-top">
        <button className="secondary round" onClick={() => (open ? go(null) : onClose())} aria-label={T.common.back}>
          <ArrowLeft />
        </button>
        {open && (
          <span className="settings-icon small" style={look(open)}>
            <Emoji name={LOOK[open].emoji} size={36} />
          </span>
        )}
        <h1>{open ? title[open] : T.parent.title}</h1>
      </header>
      {!open && (
        <div className="settings-list">
          {ORDER.map((s) => (
            <button key={s} className={`settings-tile ${due[s] ? 'due' : ''}`} style={look(s)} onClick={() => go(s)}>
              <span className="settings-icon">
                <Emoji name={LOOK[s].emoji} size={48} />
              </span>
              <span className="settings-text">
                <b>{title[s]}</b>
                {status[s] && <small>{status[s]}</small>}
              </span>
              <ArrowRight className="settings-arrow" />
            </button>
          ))}
        </div>
      )}
      {open === 'reports' && state.children.map((c) => <ReportCard key={c.id} child={c} />)}
      {open === 'children' && <ChildrenCard />}
      {open === 'access' && <AccessCard />}
      {open === 'language' && (
        <section className="card parent-card">
          <p className="muted">{T.language.note}</p>
          <LanguagePicker />
        </section>
      )}
      {open === 'voice' && <VoiceCard />}
      {open === 'sounds' && <SoundsCard />}
      {open === 'backup' && <BackupCard />}
      {open === 'pin' && <PinCard />}
      {open === 'update' && <UpdateCard />}
    </main>
  )
}

/** The children: each has a name, a colour and their own progress. One PIN for the family. */
function ChildrenCard() {
  const T = useT()
  const { state, update } = useStore()
  const [adding, setAdding] = useState(false)
  return (
    <section className="card parent-card">
      <p className="muted">{T.parent.childrenNote}</p>
      <ul className="child-list">
        {state.children.map((c) => (
          <li key={c.id}>
            <i className="dot" style={{ background: c.colour }} />
            <b>{c.name || '?'}</b>
            <span className="muted">{T.parent.learnt(SKILLS.filter((s) => c.skills[s.id]?.mastered).length, SKILLS.length)}</span>
            <span className="child-age">
              {T.parent.age} <BirthPicker born={c.born} onBorn={(born) => update((s) => updateChild(s, c.id, (x) => ({ ...x, born })))} />
            </span>
            {state.children.length > 1 && (
              <button className="secondary" onClick={() => confirm(T.parent.confirmRemove(c.name)) && update((s) => removeChild(s, c.id))}>
                {T.parent.remove}
              </button>
            )}
          </li>
        ))}
      </ul>
      {adding ? (
        <ChildForm
          submit={T.parent.add}
          onDone={({ name, colour, born }) => {
            update((s) => addChild(s, newChild(name, colour, undefined, null, born)))
            setAdding(false)
          }}
        />
      ) : (
        <div className="row">
          <button className="secondary" onClick={() => setAdding(true)}>
            {T.parent.addChild}
          </button>
        </div>
      )}
    </section>
  )
}

/** What the child can open: each item off, open or "earn first", and how much time a passed lesson earns. */
function AccessCard() {
  const T = useT()
  const { state, update } = useStore()
  const set = (id: ItemId, value: Access) => update((s) => ({ ...s, family: { ...s.family, access: { ...s.family.access, [id]: value } } }))
  const reward = (change: Partial<typeof state.family.rewards>) => update((s) => ({ ...s, family: { ...s.family, rewards: { ...s.family.rewards, ...change } } }))
  const r = state.family.rewards
  const setSubject = (subject: Subject, value: Access) => update((s) => ({ ...s, family: { ...s.family, subjects: { ...s.family.subjects, [subject]: value } } }))
  return (
    <section className="card parent-card">
      <p className="muted">{T.parent.accessNote}</p>
      <table className="access">
        <tbody>
          {ITEM_IDS.map((id) => (
            <tr key={id}>
              <td>
                <Emoji name={ITEMS[id].emoji} size={28} /> {T.items[id]}
              </td>
              <td>
                <div className="segmented">
                  {(['off', 'open', 'earn'] as const).map((value) => (
                    <button key={value} className={accessOf(state.family, id, ITEMS[id].access) === value ? '' : 'secondary'} aria-pressed={accessOf(state.family, id, ITEMS[id].access) === value} onClick={() => set(id, value)}>
                      {T.access[value]}
                    </button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>{T.parent.subjectsTitle}</h3>
      <p className="muted">{T.parent.subjectsNote}</p>
      <table className="access">
        <tbody>
          {SUBJECTS.map((subject) => (
            <tr key={subject}>
              <td>
                <Emoji name={SUBJECT_EMOJI[subject]} size={28} /> {T.home.subjects[subject]}
              </td>
              <td>
                <div className="segmented">
                  {(['off', 'open', 'earn'] as const).map((value) => (
                    <button key={value} className={state.family.subjects[subject] === value ? '' : 'secondary'} aria-pressed={state.family.subjects[subject] === value} onClick={() => setSubject(subject, value)}>
                      {T.access[value]}
                    </button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="stepper-row">
        <span>
          {T.parent.checksPerLesson}
          <br />
          <small className="muted">{T.parent.checksNote(passOf(checksOf(r.checks)), checksOf(r.checks))}</small>
        </span>
        <div className="segmented">
          {CHECK_OPTIONS.map((n) => (
            <button key={n} className={checksOf(r.checks) === n ? '' : 'secondary'} aria-pressed={checksOf(r.checks) === n} onClick={() => reward({ checks: n })}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <Stepper label={T.parent.lessonsToOpen} value={r.lessonsToOpen} min={1} max={5} step={1} unit={T.parent.lessonsCount} onChange={(n) => reward({ lessonsToOpen: n })} />
      <Stepper label={T.parent.minutesPerLesson} value={r.minutesPerLesson} min={5} max={30} step={5} onChange={(n) => reward({ minutesPerLesson: n })} />
      <Stepper label={T.parent.maxPerDay} value={r.maxPerDay} min={10} max={180} step={5} onChange={(n) => reward({ maxPerDay: n })} />
    </section>
  )
}

/** A number with − and +. `unit` says what it counts ("10 min", "2 lessons"); minutes when not given. */
function Stepper({ label, value, min, max, step, unit = (n) => `${n} min`, onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <div className="stepper-row">
      <span>{label}</span>
      <div className="row">
        <button className="secondary round" onClick={() => onChange(Math.max(min, value - step))} disabled={value <= min} aria-label={`${label} −`}>
          −
        </button>
        <strong>{unit(value)}</strong>
        <button className="secondary round" onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} aria-label={`${label} +`}>
          +
        </button>
      </div>
    </div>
  )
}

/**
 * Who reads aloud: Mary (female) or Barry (male), the best voices the device has (see shared/speak.ts), or none.
 * Says when the device has too few voices, and has a test.
 */
function VoiceCard() {
  const T = useT()
  const lang = useLang()
  const { state, update } = useStore()
  const want = state.family.voice
  const plan = useVoicePlan(lang)
  const choice = want === 'off' ? null : (plan?.[want] ?? null)
  const set = (voice: VoiceOption) => update((s) => ({ ...s, family: { ...s.family, voice } }))
  const label = (o: VoiceOption) => (o === 'off' ? T.parent.voiceOff : VOICE_NAMES[o])
  return (
    <section className="card parent-card">
      <p className="muted">{T.parent.voiceNote}</p>
      <div className="row">
        {VOICE_OPTIONS.map((o) => (
          <button key={o} className={`voice-option ${want === o ? '' : 'secondary'}`} aria-pressed={want === o} onClick={() => set(o)}>
            {label(o)}
            {o !== 'off' && <small>{o === 'male' ? T.parent.male : T.parent.female}</small>}
          </button>
        ))}
      </div>
      {want !== 'off' && (
        <div className="row">
          <button className="secondary" onClick={() => speak(T.parent.sample, lang)} disabled={!choice}>
            {T.parent.test}
          </button>
        </div>
      )}
      {want === 'off' && <p className="muted">{T.parent.voiceOffNote}</p>}
      {want !== 'off' && !choice && <p className="muted">{T.parent.noVoice}</p>}
      {choice && (!choice.exact || choice.shared) && <p className="muted">{T.parent.sameVoice}</p>}
    </section>
  )
}

/** Sound effects on or off, and a try (shared/sounds.ts). */
function SoundsCard() {
  const T = useT()
  const { state, update } = useStore()
  const on = state.family.sounds
  const set = (sounds: boolean) => update((s) => ({ ...s, family: { ...s.family, sounds } }))
  return (
    <section className="card parent-card">
      <p className="muted">{T.parent.soundsNote}</p>
      <div className="row">
        {[true, false].map((value) => (
          <button key={String(value)} className={on === value ? '' : 'secondary'} aria-pressed={on === value} onClick={() => set(value)}>
            {value ? T.common.on : T.common.off}
          </button>
        ))}
        <button className="secondary" onClick={() => playSound('right')} disabled={!on}>
          {T.parent.soundsTry}
        </button>
      </div>
      <h3>{T.parent.cheers}</h3>
      <p className="muted">{T.parent.cheersNote}</p>
      <div className="row">
        {[true, false].map((value) => (
          <button key={String(value)} className={state.family.cheers === value ? '' : 'secondary'} aria-pressed={state.family.cheers === value} onClick={() => update((s) => ({ ...s, family: { ...s.family, cheers: value } }))}>
            {value ? T.common.on : T.common.off}
          </button>
        ))}
      </div>
      <h3>{T.parent.motion}</h3>
      <p className="muted">{T.parent.motionNote}</p>
      <div className="row">
        {(['lively', 'calm'] as const).map((value) => (
          <button key={value} className={state.family.motion === value ? '' : 'secondary'} aria-pressed={state.family.motion === value} onClick={() => update((s) => ({ ...s, family: { ...s.family, motion: value } }))}>
            {value === 'lively' ? T.parent.lively : T.parent.calm}
          </button>
        ))}
      </div>
    </section>
  )
}

function BackupCard() {
  const T = useT()
  const { state, update, replace } = useStore()
  const [message, setMessage] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const [now] = useState(Date.now)
  const save = async () => {
    await saveBackupFile(makeBackup(state))
    update((s) => ({ ...s, lastBackupAt: Date.now() }))
    setMessage(T.parent.saved)
  }
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const restored = parseBackup(await f.text())
      if (!confirm(T.parent.confirmRestore)) return
      // A backup holds no PIN: this device keeps the one it has.
      const { pin, recovery } = state.family
      replace({ ...restored, family: { ...restored.family, pin, recovery, pinLock: NO_LOCK } })
      setMessage(T.parent.restored)
    } catch (err) {
      setMessage(err instanceof BackupError ? T.parent.errors[err.reason] : String(err))
    }
  }
  return (
    <section className={`card parent-card ${backupDue(state, now) ? 'due' : ''}`}>
      <p className="muted">{T.parent.backupNote}</p>
      <p>{state.lastBackupAt ? T.parent.lastBackup(new Date(state.lastBackupAt).toLocaleDateString()) : T.parent.never}</p>
      <div className="row">
        <button onClick={() => void save()}>{T.parent.backupNow}</button>
        <button className="secondary" onClick={() => file.current?.click()}>
          {T.parent.restore}
        </button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => void restore(e)} />
      </div>
      {message && <p className="pill">{message}</p>}
    </section>
  )
}

/** The version running, and "Update now": loads the newest version from the repository's site straight away. */
function UpdateCard() {
  const T = useT()
  const [state, setState] = useState<'idle' | 'looking' | 'newest' | 'offline'>('idle')
  const update = async () => {
    setState('looking')
    const found = await updateNow()
    if (found !== 'reloading') setState(found)
  }
  return (
    <section className="card parent-card">
      <p className="muted">{T.parent.updateNote}</p>
      <p>{T.parent.version(runningVersion())}</p>
      <div className="row">
        <button className="secondary" onClick={() => void update()} disabled={state === 'looking'}>
          {state === 'looking' ? T.parent.updating : T.parent.update}
        </button>
      </div>
      {state === 'newest' && <p className="pill">{T.parent.upToDate}</p>}
      {state === 'offline' && <p className="pill">{T.parent.updateOffline}</p>}
    </section>
  )
}

/** Changing the PIN (with a new recovery code, shown once). */
function PinCard() {
  const T = useT()
  const { state, update } = useStore()
  const [changing, setChanging] = useState(false)
  const [details, setDetails] = useState(false)
  const [done, setDone] = useState('')
  const missing = !state.family.recoveryEmail || !state.family.secretWord
  return (
    <section className={`card parent-card ${missing ? 'due' : ''}`}>
      {missing && <p>{T.recovery.detailsMissing}</p>}
      <div className="row">
        <button className="secondary" onClick={() => setChanging(true)}>
          {T.parent.changePin}
        </button>
        <button className={missing ? '' : 'secondary'} onClick={() => setDetails(true)}>
          {T.recovery.detailsChange}
        </button>
      </div>
      {done && <p className="pill">{done}</p>}
      {details && (
        <RecoveryDetails
          onClose={() => setDetails(false)}
          onDone={(recoveryEmail, secretWord) => {
            update((s) => ({ ...s, family: { ...s.family, recoveryEmail, secretWord } }))
            setDetails(false)
            setDone(T.recovery.detailsSaved)
          }}
        />
      )}
      {changing && (
        <ChoosePin
          onClose={() => setChanging(false)}
          onDone={(pin, recovery) => {
            update((s) => ({ ...s, family: { ...s.family, pin, recovery, pinLock: NO_LOCK } }))
            setChanging(false)
            setDone(T.parent.pinChanged)
          }}
        />
      )}
    </section>
  )
}
