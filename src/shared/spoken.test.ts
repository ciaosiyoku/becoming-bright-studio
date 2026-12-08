import { describe, expect, it } from 'vitest'
import { forSpeech, languageParts } from './spoken'

describe('reading maths aloud', () => {
  it('says the signs between numbers as words', () => {
    expect(forSpeech('What is 4 − 2?', 'en')).toBe('What is 4 minus 2?')
    expect(forSpeech('What is 7 + 5?', 'en')).toBe('What is 7 plus 5?')
    expect(forSpeech('6 × 3 = 18', 'en')).toBe('6 times 3 equals 18')
    expect(forSpeech('12 ÷ 4 = ?', 'en')).toBe('12 divided by 4 equals what')
    expect(forSpeech('3 + _ = 5', 'en')).toBe('3 plus what equals 5')
    expect(forSpeech('8 - 3', 'en')).toBe('8 minus 3')
    expect(forSpeech('Was ist 4 − 2?', 'de')).toBe('Was ist 4 minus 2?')
    expect(forSpeech('6 × 3', 'de')).toBe('6 mal 3')
    expect(forSpeech('Combien font 4 − 2 ?', 'fr')).toBe('Combien font 4 moins 2?')
  })
  it('reads arrows, fractions, per cent, degrees and comparisons', () => {
    expect(forSpeech('Start at 9, jump back 4 → 5.', 'en')).toBe('Start at 9, jump back 4, that makes 5.')
    expect(forSpeech('What is 3/4 of 8?', 'en')).toBe('What is 3 quarters of 8?')
    expect(forSpeech('1/2', 'en')).toBe('one half')
    expect(forSpeech('3/4', 'de')).toBe('3 Viertel')
    expect(forSpeech('25%', 'fr')).toBe('25 pour cent')
    expect(forSpeech('It is 30°C.', 'en')).toBe('It is 30 degrees C.')
    expect(forSpeech('7 > 3', 'en')).toBe('7 is more than 3')
    expect(forSpeech('2 < 9', 'de')).toBe('2 ist kleiner als 9')
  })
  it('leaves ordinary words alone and drops pictures', () => {
    expect(forSpeech('A well-known story, for ages 10–12.', 'en')).toBe('A well-known story, for ages 10–12.')
    expect(forSpeech('How many 🍎 are there?', 'en')).toBe('How many are there?')
    expect(forSpeech('Qui est là ?', 'fr')).toBe('Qui est là?')
  })
})

describe('reading words, codes and units aloud', () => {
  it('spells codes and spelt words letter by letter', () => {
    expect(forSpeech('If DOG is written CNF, how is HAT written?', 'en')).toBe('If D, O, G is written C, N, F, how is H, A, T written?')
    expect(forSpeech('Picture patterns: AAB', 'en')).toBe('Picture patterns: A, A, B')
    expect(forSpeech('apple is spelt a-p-p-l-e.', 'en')).toBe('apple is spelt a, p, p, l, e.')
    expect(forSpeech('Sun starts with s: s-s-sun.', 'en')).toBe('Sun starts with s: s, s, sun.')
    expect(forSpeech('Was tun wir bei einer Tür mit „ZIEHEN“?', 'de')).toBe('Was tun wir bei einer Tür mit „ZIEHEN“?')
  })
  it('says units, money and big numbers', () => {
    expect(forSpeech('about 10 N on every kilogram, so 5 kg', 'en')).toBe('about 10 newtons on every kilogram, so 5 kilograms')
    expect(forSpeech('for example 1,5 V', 'fr')).toBe('for example 1,5 volts')
    expect(forSpeech('5 presents cost 75p', 'en')).toBe('5 presents cost 75 pence')
    expect(forSpeech('Price stories to £5', 'en')).toBe('Price stories to 5 pounds')
    expect(forSpeech('il y a environ 5 000 ans', 'fr')).toBe('il y a environ 5000 ans')
    expect(forSpeech('Du löst 10 g Salz', 'de')).toBe('Du löst 10 Gramm Salz')
  })
  it('reads a slash as "or" and a gap between words as a pause', () => {
    expect(forSpeech('“was/were” plus an -ing verb', 'en')).toBe('“was or were” plus an -ing verb')
    expect(forSpeech('il/elle/on a', 'fr')).toBe('il ou elle ou on a')
    expect(forSpeech('The cat ___ on the mat.', 'en')).toBe('The cat, on the mat.')
    expect(forSpeech('Open goes with shut. Day goes with …?', 'en')).toBe('Open goes with shut. Day goes with what?')
  })
})

describe('French words in the French lessons', () => {
  const parts = (text: string) => languageParts(text, 'en', 'fr').map((p) => `${p.lang}: ${p.text}`)
  it('gives the French words to the French voice and the rest to the English one', () => {
    expect(parts('What does ‘le chat’ mean?')).toEqual(['en: What does ‘', 'fr: le chat’', 'en: mean?'])
    expect(parts('Cheese is le fromage.')).toEqual(['en: Cheese is', 'fr: le fromage.'])
    expect(parts('June is juin. Juillet is July.')).toEqual(['en: June is', 'fr: juin. Juillet', 'en: is July.'])
    expect(parts('How do you say ‘ill’ in French?')).toEqual(['en: How do you say ‘ill’ in French?'])
  })
  it('leaves other languages whole', () => {
    expect(languageParts('Was ist 4 − 2?', 'de', 'fr')).toEqual([{ lang: 'de', text: 'Was ist 4 − 2?' }])
  })
})
