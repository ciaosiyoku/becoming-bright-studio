import { useEffect, useState } from 'react'
import { useStore } from '@/app/store'
import type { Lang } from '@/i18n'
import { forSpeech, languageParts } from './spoken'

// Reading aloud with the device's own voices (Web Speech API). Nothing is sent anywhere by the app. A device without
// a voice for the language shows the words only (the speaker buttons hide). One thing is read at a time.
//
// Female or male voice (a family setting): browsers do not say which a voice is, so it is guessed from the voice's
// name (the usual Microsoft, Apple and Google voices are named). When the device has no voice of the chosen kind
// for a language, the nearest voice is used with a higher or lower pitch instead (voiceChoice says which).

// Few devices have a Yoruba voice: without one, the speaker buttons hide and the words are shown only.
const VARIANT: Record<Lang, string> = { en: 'en-GB', de: 'de-DE', fr: 'fr-FR', yo: 'yo-NG' }

export type VoiceGender = 'female' | 'male'

/**
 * The grown-ups' choice: Mary (the best female voice the device has), Barry (the best male voice), or no reading
 * aloud at all ("off": the words are shown, the speaker buttons hide).
 */
export type VoiceOption = 'female' | 'male' | 'off'
export const VOICE_OPTIONS: VoiceOption[] = ['female', 'male', 'off']
/** The readers' names, the same in every language. */
export const VOICE_NAMES: Record<Exclude<VoiceOption, 'off'>, string> = { female: 'Mary', male: 'Barry' }

// Voice names by kind ("female" is tested first: it contains "male").
const FEMALE =
  /female|woman|zira|aria|jenny|hazel|susan|libby|sonia|maisie|natasha|clara|samantha|karen|moira|tessa|fiona|victoria|allison|ava|serena|kate|martha|nicky|katja|hedda|amala|seraphina|marlene|vicki|anna|petra|helena|julie|denise|eloise|vivienne|amelie|audrey|aurelie|celine|virginie|hortense|marie|ezinne/i
const MALE = /\bmale\b|\bman\b|david|mark|guy|george|ryan|thomas|daniel|alex|fred|arthur|oliver|james|christopher|eric|roger|aaron|gordon|rishi|stefan|conrad|killian|markus|yannick|hans|paul|henri|claude|remy|antoine|jerome|nicolas|olivier|abeo/i

/** The kind of a voice from its name, or null when the name does not tell. Pure (tested). */
export function genderOf(name: string): VoiceGender | null {
  if (FEMALE.test(name)) return 'female'
  if (MALE.test(name)) return 'male'
  return null
}

let option: VoiceOption = 'female'
/** The family's choice (App.tsx passes it here from the settings). */
export const setVoiceOption = (o: VoiceOption) => {
  option = o
}

/** Voices that sound like a person, by their names: natural, neural, premium or enhanced voices. */
const LIFELIKE = /natural|neural|premium|enhanced|online|wavenet|siri/i

const voicesOf = (lang: Lang) => ('speechSynthesis' in globalThis ? speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)) : [])

type VoiceLike = { name: string; lang: string; localService: boolean }

/**
 * The voices for a kind, best first: of that kind, then of unknown kind, then of the other kind; among those, the
 * ones that sound most like a person first, then Google's, then the ones on the device (they work offline), then
 * the usual regional variant. Pure (tested).
 */
export function rankVoices<V extends VoiceLike>(voices: V[], lang: Lang, want: VoiceGender): V[] {
  const score = (v: V) => {
    const g = genderOf(v.name)
    return (g === want ? 1000 : g === null ? 500 : 0) + (LIFELIKE.test(v.name) ? 40 : 0) + (/google/i.test(v.name) ? 20 : 0) + (v.localService ? 4 : 0) + (v.lang === VARIANT[lang] ? 1 : 0)
  }
  return [...voices].sort((a, b) => score(b) - score(a))
}

/** How one choice reads: its voice, pitch and speed. `exact`: the voice really is of the chosen kind; `shared`: the
 * device has too few voices, so this voice also reads another choice (pitch and speed tell them apart). */
export interface VoicePick<V> {
  voice: V
  exact: boolean
  shared: boolean
  pitch: number
  rate: number
}

/** Pitch and speed per choice when its voice is not of its kind or is shared: clearly apart, still natural. */
const TUNE: Record<VoiceGender, { pitch: number; rate: number }> = {
  female: { pitch: 1.18, rate: 0.92 },
  male: { pitch: 0.72, rate: 0.86 },
}

/**
 * Mary's and Barry's voices, each a different voice when the device has two: first a voice of the choice's own kind
 * (Mary first); then any voice left, of unknown kind first (tablets often name voices only by accent: "English United
 * Kingdom", "English United States" …); last, with a single voice, both share it. A voice of the right kind, not
 * shared, reads as it is; any other gets its own pitch and speed, so Mary and Barry never sound alike.
 * null: the device has no voice for the language. Pure (tested).
 */
export function voicePlan<V extends VoiceLike>(voices: V[], lang: Lang): Record<VoiceGender, VoicePick<V>> | null {
  if (!voices.length) return null
  const order: VoiceGender[] = ['female', 'male']
  const taken = new Set<V>()
  const got: Partial<Record<VoiceGender, { voice: V; shared: boolean }>> = {}
  const take = (c: VoiceGender, voice: V | undefined) => {
    if (!voice || got[c]) return
    taken.add(voice)
    got[c] = { voice, shared: false }
  }
  // 1. A voice of the choice's own kind.
  for (const c of order) take(c, rankVoices(voices, lang, c).find((v) => !taken.has(v) && genderOf(v.name) === c))
  // 2. Any voice left (unknown kind first: rankVoices puts it before the other kind).
  for (const c of order) take(c, rankVoices(voices, lang, c).find((v) => !taken.has(v)))
  // 3. A single voice: both share it.
  for (const c of order) if (!got[c]) got[c] = { voice: rankVoices(voices, lang, c)[0], shared: true }
  const plan = {} as Record<VoiceGender, VoicePick<V>>
  for (const c of order) {
    const { voice, shared } = got[c]!
    const exact = genderOf(voice.name) === c
    plan[c] = { voice, exact, shared, ...(exact && !shared ? { pitch: 1, rate: 0.9 } : TUNE[c]) }
  }
  // Sharing a voice: both get their own pitch and speed.
  if (plan.female.voice === plan.male.voice) for (const c of order) plan[c] = { ...plan[c], shared: true, ...TUNE[c] }
  return plan
}

/** The voice for a choice, or null when reading aloud is off or the device has no voice. Pure (tested). */
export function pickVoice<V extends VoiceLike>(voices: V[], lang: Lang, choice: VoiceOption): VoicePick<V> | null {
  if (choice === 'off') return null
  return voicePlan(voices, lang)?.[choice] ?? null
}

/**
 * Reads a sentence aloud (stopping whatever was being read). `other`: a second language the sentence mixes in (the
 * French lessons, taught in English): its words are read by a voice of that language (spoken.ts: languageParts), or
 * by the main voice when the device has none.
 */
export function speak(text: string, lang: Lang, other?: Lang) {
  const picked = pickVoice(voicesOf(lang), lang, option)
  if (!picked) return
  stopSpeaking()
  const second = other ? pickVoice(voicesOf(other), other, option) : null
  const parts = other && second ? languageParts(text, lang, other) : [{ lang, text }]
  for (const part of parts) {
    const voice = part.lang === lang ? picked : second!
    // Maths signs, arrows, units and gaps read as words (spoken.ts).
    const u = new SpeechSynthesisUtterance(forSpeech(part.text, part.lang))
    u.voice = voice.voice
    u.lang = voice.voice.lang
    u.rate = voice.rate
    u.pitch = voice.pitch
    speechSynthesis.speak(u)
  }
}

// Each new reading gets a number, so the end of a reading that was stopped is not mistaken for a finished one.
let reading = 0

export const stopSpeaking = () => {
  reading++
  if ('speechSynthesis' in globalThis) speechSynthesis.cancel()
}

/**
 * Reads a text aloud and reports along the way: `onWord` with the character reached (to light up the word being read,
 * where the browser tells), `onEnd` once it has been read to the end (not when it was stopped). False when nothing can
 * read it (reading aloud off, or no voice for the language).
 */
export function speakAlong(text: string, lang: Lang, on: { onWord?: (charIndex: number) => void; onEnd?: () => void }): boolean {
  const picked = pickVoice(voicesOf(lang), lang, option)
  if (!picked) return false
  stopSpeaking()
  const mine = ++reading
  const u = new SpeechSynthesisUtterance(text)
  u.voice = picked.voice
  u.lang = picked.voice.lang
  u.rate = picked.rate
  u.pitch = picked.pitch
  u.onboundary = (e) => {
    if (mine === reading && e.name !== 'sentence') on.onWord?.(e.charIndex)
  }
  u.onend = () => {
    if (mine === reading) on.onEnd?.()
  }
  speechSynthesis.speak(u)
  return true
}

/** The voices of a language, updated when the browser has loaded them (they often arrive after the page). */
function useVoices(lang: Lang): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState(() => voicesOf(lang))
  useEffect(() => {
    if (!('speechSynthesis' in globalThis)) return
    const update = () => setVoices(voicesOf(lang))
    update()
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [lang])
  return voices
}

/** True when the device can read in this language and reading aloud is on (else the speaker buttons hide). */
export function useCanSpeak(lang: Lang): boolean {
  const off = useStore().state.family.voice === 'off'
  const voices = useVoices(lang)
  return !off && voices.length > 0
}

/** The voice that will read a language for a choice (for the grown-ups' screen). */
export function useVoiceChoice(lang: Lang, choice: VoiceOption) {
  return pickVoice(useVoices(lang), lang, choice)
}

/** Mary's and Barry's voices (for the grown-ups' screen). */
export function useVoicePlan(lang: Lang) {
  return voicePlan(useVoices(lang), lang)
}
