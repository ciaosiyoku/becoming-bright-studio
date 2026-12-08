import type { Lang } from '@/i18n'
import type { PinHash } from '@/parent/pin'
import type { VoiceOption } from '@/shared/speak'
import type { Subject } from '@/skills/types'
import { type Access, defaultAccess, type ItemId } from './items'

// The app state: one document, saved on the device under one key (STATE_KEY, see store.tsx). Pure helpers,
// tested in state.test.ts. Adding a field later: give it a default in emptyState/newChild; withDefaults fills
// it in for documents saved before.

export const STATE_KEY = 'state'
export const STATE_VERSION = 1

/** A wrong answer in a check, kept for the parent screen ("today's misses"). */
export interface Miss {
  /** "YYYY-MM-DD" */
  day: string
  skill: string
  prompt: string
  given: string
  answer: string
}

/** How far a child is with one skill. */
export interface SkillProgress {
  /** 8 of 10 checks right once: mastered (4 of 5 before lessons had 10 checks). */
  mastered: boolean
  /** "YYYY-MM-DD" of the session that mastered it. */
  masteredOn?: string
  /** Sessions finished (teach card, guided tries and checks). */
  sessions: number
  /** Checks right in the last session. */
  lastScore: number | null
  /** How many checks the last session had (10; missing: 5, saved before lessons had 10 checks). */
  lastOf?: number
}

/** Was the last session all right ("10 of 10", or "5 of 5" in a session saved before lessons had 10 checks)? */
export const isPerfect = (p: SkillProgress | undefined): boolean => !!p && p.lastScore !== null && p.lastScore >= (p.lastOf ?? 5)

/** The share of the last session's checks that were right (0–1). */
export const lastShare = (p: SkillProgress | undefined): number => (p?.lastScore ?? 0) / (p?.lastOf ?? 5)

export interface Child {
  id: string
  name: string
  /** The child's colour (buttons, their card on the home screen). */
  colour: string
  skills: Record<string, SkillProgress>
  /** Recent misses, newest last (at most MAX_MISSES). */
  misses: Miss[]
  /** Month and year of birth ("2019-05"), chosen by a grown-up: the age comes from it (ageOf), so it grows by itself. */
  born?: string | null
  /** The age chosen before birth months were asked (4 to 12); used only when `born` is missing. null: every skill. */
  age: number | null
  /** Stories listened to the end, and whys whose answer was opened (ids): ticked in the lists. */
  heard: string[]
  whysRead: string[]
  /** Their level in each thinking game (games/levels.ts). */
  levels: Record<string, number>
  /** The skill the child chose to learn (the Learn tab shows only this one). */
  current: string | null
  /** Lessons passed (8 of 10 checks) per day ("YYYY-MM-DD" → count): they earn time (app/access.ts). */
  passes: Record<string, number>
  /** Lessons finished per day, with their checks right and done: for the reports. */
  lessons: Record<string, { count: number; right: number; checks: number }>
  /** Earned time used per day, in seconds. */
  earnedUsed: Record<string, number>
  /** Seconds spent per day and area ("YYYY-MM-DD" → lessons / games / media / explore): for the reports. */
  usage: Record<string, Record<string, number>>
}

/** The areas whose time the reports count. */
export type Area = 'lessons' | 'games' | 'media' | 'explore'

/** Family-level settings: one PIN for the whole family, whichever child is using the app. */
export interface Family {
  /** The parent PIN, stored only as a salted hash (parent/pin.ts). null until it is chosen. */
  pin: PinHash | null
  /** The recovery code for a forgotten PIN, stored only as a hash. */
  recovery: PinHash | null
  /** The grown-up's email address and secret word, as hashes: one of them is needed with the recovery code. */
  recoveryEmail: PinHash | null
  secretWord: PinHash | null
  /** Wrong PIN tries and the wait they started (parent/pin.ts). */
  pinLock: { wrong: number; until: number }
  /** Each game, radio, story, video and explore item: off, open, or "earn first" (app/items.ts). */
  access: Record<ItemId, Access>
  /** Each subject: off, open, or "earn first" (opens for the day after `rewards.lessonsToOpen` passed lessons). */
  subjects: Record<Subject, Access>
  /** Earned time: minutes per passed lesson, and the most a day; lessons passed in a day that open the "earn first" subjects. */
  /** Earned time, lessons to pass first, and checks per lesson (5, 7 or 10; lesson/session.ts). */
  rewards: { minutesPerLesson: number; maxPerDay: number; lessonsToOpen: number; checks: number }
  /** Who reads aloud: Mary (female), Barry (male), or "off" (shared/speak.ts). */
  voice: VoiceOption
  /** Soft sound effects for taps, answers and a finished lesson (shared/sounds.ts). */
  sounds: boolean
  /** Sunny cheers a right answer (off: a calm smile only). */
  cheers: boolean
  /** Movement: "lively" pops and bounces, or "calm" (none). The tablet's reduce-motion setting also makes it calm. */
  motion: 'lively' | 'calm'
}

export interface AppState {
  version: number
  family: Family
  children: Child[]
  /** The child using the app now. */
  activeChild: string | null
  /** The app language; null = the device language. */
  lang: Lang | null
  /** ms since 1970 of the last backup file, or null. */
  lastBackupAt: number | null
  updatedAt: number
}

export const MAX_MISSES = 300
export const COLOURS = ['#5b6cf0', '#e2557e', '#178c84', '#e08a1e', '#8b5cf6', '#22a06b'] as const

/** Maths, English and the Primer always open; patterns, science, French and the three reasoning subjects opened by passing lessons first. */
export const defaultSubjects = (): Record<Subject, Access> => ({ numbers: 'open', words: 'open', primer: 'open', patterns: 'earn', science: 'earn', french: 'earn', verbal: 'earn', quantitative: 'earn', qualitative: 'earn' })

export const emptyFamily = (): Family => ({ pin: null, recovery: null, recoveryEmail: null, secretWord: null, pinLock: { wrong: 0, until: 0 }, access: defaultAccess(), subjects: defaultSubjects(), rewards: { minutesPerLesson: 10, maxPerDay: 45, lessonsToOpen: 2, checks: 10 }, voice: 'female', sounds: true, cheers: true, motion: 'lively' })

export const emptyState = (): AppState => ({ version: STATE_VERSION, family: emptyFamily(), children: [], activeChild: null, lang: null, lastBackupAt: null, updatedAt: 0 })

/** A child's age in whole years today, from their month and year of birth (or the age chosen before). Pure (tested). */
export function ageOf(child: Pick<Child, 'age' | 'born'> | null | undefined, now: Date = new Date()): number | null {
  if (!child) return null
  const m = /^(\d{4})-(\d{2})$/.exec(child.born ?? '')
  if (!m) return child.age
  const months = (now.getFullYear() - Number(m[1])) * 12 + (now.getMonth() + 1 - Number(m[2]))
  return Math.max(0, Math.floor(months / 12))
}

export function newChild(name: string, colour: string, id: string = crypto.randomUUID(), age: number | null = null, born: string | null = null): Child {
  return { id, name: name.trim(), colour, age, born, heard: [], whysRead: [], levels: {}, skills: {}, misses: [], current: null, passes: {}, lessons: {}, earnedUsed: {}, usage: {} }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const VOICES: readonly unknown[] = ['female', 'male', 'off']
/** The reading voice as saved; the older choices (two voices of each kind) become Mary or Barry. Pure. */
export const voiceOf = (saved: unknown): VoiceOption =>
  VOICES.includes(saved) ? (saved as VoiceOption) : typeof saved === 'string' && saved.startsWith('male') ? 'male' : 'female'

/** A saved document completed with today's defaults (fields added in a later version), children included. Pure. */
export function withDefaults(saved: unknown): AppState {
  const base = emptyState()
  if (!isObject(saved)) return base
  const state = { ...base, ...saved } as AppState
  const savedFamily = isObject(saved.family) ? saved.family : {}
  state.family = { ...emptyFamily(), ...savedFamily, access: { ...defaultAccess(), ...(isObject(savedFamily.access) ? savedFamily.access : {}) },
    subjects: { ...defaultSubjects(), ...(isObject(savedFamily.subjects) ? savedFamily.subjects : {}) },
    rewards: { ...emptyFamily().rewards, ...(isObject(savedFamily.rewards) ? savedFamily.rewards : {}) },
    voice: voiceOf(savedFamily.voice),
  }
  state.children = Array.isArray(saved.children) ? saved.children.filter(isObject).map((c) => ({ ...newChild('', COLOURS[0], String(c.id ?? crypto.randomUUID())), ...c }) as Child) : []
  if (!state.children.some((c) => c.id === state.activeChild)) state.activeChild = state.children[0]?.id ?? null
  return state
}

/** The child using the app now, or null before setup. */
export const activeChild = (s: AppState): Child | null => s.children.find((c) => c.id === s.activeChild) ?? null

/** Adds a child and makes them the one using the app. Pure. */
export const addChild = (s: AppState, child: Child): AppState => ({ ...s, children: [...s.children, child], activeChild: child.id })

/** Removes a child and their progress; another child (if any) becomes the active one. Pure. */
export function removeChild(s: AppState, id: string): AppState {
  const children = s.children.filter((c) => c.id !== id)
  return { ...s, children, activeChild: s.activeChild === id ? (children[0]?.id ?? null) : s.activeChild }
}

/** Changes one child. Pure. */
export const updateChild = (s: AppState, id: string, change: (c: Child) => Child): AppState => ({ ...s, children: s.children.map((c) => (c.id === id ? change(c) : c)) })

/** "YYYY-MM-DD" in local time. */
export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** A list of ids with one more (unchanged when it is already there). Pure. */
export const withId = (ids: readonly string[] | undefined, id: string): string[] => (ids?.includes(id) ? [...ids] : [...(ids ?? []), id])
