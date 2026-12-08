import type { Lang } from '@/i18n'
import { EITHER, FRENCH } from './frenchWords'

// What is read aloud, in words: the device voices read maths signs badly or not at all ("4 − 2" came out as "4 2",
// "→" and "_" as nothing, fractions as dates), and some read picture characters by name. So before a sentence is
// read, signs between numbers become words in the app language: minus, plus, times, divided by, equals, more and less
// than, per cent, degrees, a fraction's name, a gap ("what"), and "→" a short "that makes". Codes and patterns in
// capitals (DOG, AAB) and words spelt with hyphens (a-p-p-l-e) are read letter by letter; units and money (10 N,
// 5 kg, 75p, £5) as words; 5 000 as one number; "il/elle" as "il ou elle"; a gap between words as a pause. The screen
// keeps the signs.
// Pure (tested in spoken.test.ts).

interface Words {
  minus: string
  plus: string
  times: string
  divided: string
  equals: string
  less: string
  more: string
  gap: string
  makes: string
  percent: string
  degrees: string
  /** "il/elle" → "il ou elle". */
  or: string
  /** A question that ends on a gap ("Day goes with …?") asks "what?". */
  what: string
  /** Units after a number, as words: 10 N, 5 kg, 1,5 V, 46p, £5. */
  units: Record<string, string>
  /** A fraction in words: 3, 4 → "3 quarters". */
  fraction: (n: number, d: number) => string
}

const EN_DEN: Record<number, [string, string]> = {
  2: ['half', 'halves'],
  3: ['third', 'thirds'],
  4: ['quarter', 'quarters'],
  5: ['fifth', 'fifths'],
  6: ['sixth', 'sixths'],
  7: ['seventh', 'sevenths'],
  8: ['eighth', 'eighths'],
  9: ['ninth', 'ninths'],
  10: ['tenth', 'tenths'],
  12: ['twelfth', 'twelfths'],
  100: ['hundredth', 'hundredths'],
}
const DE_DEN: Record<number, string> = { 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 12: 'Zwölftel', 100: 'Hundertstel' }
const FR_DEN: Record<number, [string, string]> = {
  2: ['demi', 'demis'],
  3: ['tiers', 'tiers'],
  4: ['quart', 'quarts'],
  5: ['cinquième', 'cinquièmes'],
  6: ['sixième', 'sixièmes'],
  7: ['septième', 'septièmes'],
  8: ['huitième', 'huitièmes'],
  9: ['neuvième', 'neuvièmes'],
  10: ['dixième', 'dixièmes'],
  12: ['douzième', 'douzièmes'],
  100: ['centième', 'centièmes'],
}

const WORDS: Record<Lang, Words> = {
  en: {
    minus: 'minus',
    plus: 'plus',
    times: 'times',
    divided: 'divided by',
    equals: 'equals',
    less: 'is less than',
    more: 'is more than',
    gap: 'what',
    makes: 'that makes',
    percent: 'percent',
    degrees: 'degrees',
    or: 'or',
    what: 'what',
    units: { N: 'newtons', kg: 'kilograms', g: 'grams', V: 'volts', km: 'kilometres', cm: 'centimetres', mm: 'millimetres', m: 'metres', ml: 'millilitres', p: 'pence', '£': 'pounds' },
    fraction: (n, d) => (EN_DEN[d] ? `${n === 1 ? 'one' : n} ${EN_DEN[d][n === 1 ? 0 : 1]}` : `${n} over ${d}`),
  },
  de: {
    minus: 'minus',
    plus: 'plus',
    times: 'mal',
    divided: 'geteilt durch',
    equals: 'gleich',
    less: 'ist kleiner als',
    more: 'ist größer als',
    gap: 'wie viel',
    makes: 'das ergibt',
    percent: 'Prozent',
    degrees: 'Grad',
    or: 'oder',
    what: 'was',
    units: { N: 'Newton', kg: 'Kilogramm', g: 'Gramm', V: 'Volt', km: 'Kilometer', cm: 'Zentimeter', mm: 'Millimeter', m: 'Meter', ml: 'Milliliter', '£': 'Pfund' },
    fraction: (n, d) => (d === 2 ? (n === 1 ? 'ein Halb' : `${n} Halbe`) : DE_DEN[d] ? `${n === 1 ? 'ein' : n} ${DE_DEN[d]}` : `${n} durch ${d}`),
  },
  fr: {
    minus: 'moins',
    plus: 'plus',
    times: 'fois',
    divided: 'divisé par',
    equals: 'égale',
    less: 'est plus petit que',
    more: 'est plus grand que',
    gap: 'combien',
    makes: 'ça fait',
    percent: 'pour cent',
    degrees: 'degrés',
    or: 'ou',
    what: 'quoi',
    units: { N: 'newtons', kg: 'kilogrammes', g: 'grammes', V: 'volts', km: 'kilomètres', cm: 'centimètres', mm: 'millimètres', m: 'mètres', ml: 'millilitres', '£': 'livres' },
    fraction: (n, d) => (FR_DEN[d] ? `${n === 1 ? 'un' : n} ${FR_DEN[d][n === 1 ? 0 : 1]}` : `${n} sur ${d}`),
  },
  yo: {
    minus: 'yọ',
    plus: 'àti',
    times: 'ìlọ́po',
    divided: 'pín sí',
    equals: 'jẹ́',
    less: 'kéré ju',
    more: 'tóbi ju',
    gap: 'mélòó',
    makes: 'ó di',
    percent: 'nínú ọgọ́rùn-ún',
    degrees: 'ìwọ̀n',
    or: 'tàbí',
    what: 'kí ni',
    units: {},
    fraction: (n, d) => `${n} nínú ${d}`,
  },
}

// A number as written in the questions: 12, 3.5, 3,5, 1 000, 1,000 (no sign, which is read as a word here).
const NUM = String.raw`\d+(?:[.,]\d+)?`

/** A sentence as it should be read aloud in a language. */
export function forSpeech(text: string, lang: Lang): string {
  const w = WORDS[lang]
  const unit = (n: string, u: string) => (w.units[u] ? `${n} ${w.units[u]}` : `${n} ${u}`)
  let s = text
    // Thousands written with a space (5 000, 10 000) are one number, not "5, 0 0 0".
    .replace(/\b(\d{1,3})(?:[ \u00a0\u202f](\d{3}))+\b/g, (all: string) => all.replace(/[ \u00a0\u202f]/g, ''))
    // A first sound stretched out (s-s-sun) reads as the sound twice, then the word.
    .replace(/\b(\p{L})((?:-\1)+)-(\p{L}{2,})\b/gu, (_: string, l: string, more: string, word: string) => `${[l, ...more.split('-').filter(Boolean)].join(', ')}, ${word}`)
    // A word spelt out with hyphens (a-p-p-l-e) reads letter by letter, with a short pause between.
    .replace(/\b\p{L}(?:-\p{L})+\b/gu, (all: string) => all.split('-').join(', '))
    // A code or pattern in capitals (AAB, DOG, CNF) reads letter by letter, not as a word (English: the German and
    // French texts write a few words in capitals, like „ZIEHEN“ on a door).
    .replace(/\b[A-Z]{2,8}\b/g, (all: string) => (lang === 'en' && !/^[IVXLC]+$/.test(all) ? all.split('').join(', ') : all))
    // Units and money after (or before) a number: 10 N, 5 kg, 46p, £5.
    .replace(/£\s?(\d+(?:[.,]\d+)?)/g, (_: string, n: string) => unit(n, '£'))
    .replace(/(\d+(?:[.,]\d+)?)\s?(kg|km|cm|mm|ml|N|V|g|m)\b/g, (_: string, n: string, u: string) => unit(n, u))
    .replace(/(\d+)p\b/g, (_: string, n: string) => unit(n, 'p'))
    // "il/elle", "was/were": either word.
    .replace(/(\p{L})\/(?=\p{L})/gu, `$1 ${w.or} `)
    // Pictures (emoji) are not read out by name.
    .replace(/\p{Extended_Pictographic}️?/gu, ' ')
    // A gap between words ("The cat ___ on the mat") is a short pause, not "what".
    .replace(/([\p{L}’'],?\s+)_+(?=,?\s+\p{L})/gu, '$1… ')
    // A gap to fill in an equation: _, __ or □ anywhere; ? only next to a sign (a French question ends in " ?").
    .replace(/(^|[\s(=+−×÷·-])(?:_+|□)(?=\s|$|[=+−×÷·<>).,!?-])/g, `$1 ${w.gap} `)
    .replace(/([=+−×÷·<>]\s*)\?(?=\s|$|[.,!])/g, `$1 ${w.gap} `)
    .replace(/(^|\s)\?(?=\s*[=+−×÷·<>])/g, `$1 ${w.gap} `)
    // Fractions: 3/4, but not dates or longer slashes (1/2/3).
    .replace(new RegExp(String.raw`(?<![\d/])(\d{1,3})\s*/\s*(\d{1,3})(?![\d/])`, 'g'), (_, n: string, d: string) => ` ${w.fraction(+n, +d)} `)
    .replace(/(\d)\s*%/g, `$1 ${w.percent}`)
    .replace(/(\d)\s*°(C|F)?/g, (_, d: string, unit?: string) => `${d} ${w.degrees}${unit ? ` ${unit}` : ''}`)
    // Signs between numbers (or a gap, already a word, or a bracket).
    // Minus: the minus sign anywhere, a hyphen only with spaces between numbers ("4 - 2", not "well-known" or 10–12).
    .replace(new RegExp(String.raw`(${NUM}|\)|${w.gap})\s+-\s+(?=${NUM}|\(|${w.gap})`, 'g'), `$1 ${w.minus} `)
    .replace(/\s*[−]\s*/g, ` ${w.minus} `)
    .replace(/\s*\+\s*/g, ` ${w.plus} `)
    .replace(/\s*[×·]\s*/g, ` ${w.times} `)
    .replace(/\s*÷\s*/g, ` ${w.divided} `)
    .replace(/\s*=\s*/g, ` ${w.equals} `)
    .replace(new RegExp(String.raw`(${NUM}|${w.gap})\s*<\s*(?=${NUM}|${w.gap})`, 'g'), `$1 ${w.less} `)
    .replace(new RegExp(String.raw`(${NUM}|${w.gap})\s*>\s*(?=${NUM}|${w.gap})`, 'g'), `$1 ${w.more} `)
    // An arrow in an explanation: "jump back 4 → 5" reads "jump back 4, that makes 5".
    .replace(/\s*[→⟶]\s*/g, `, ${w.makes} `)
    .replace(/\s*[←]\s*/g, ', ')
    // "Day goes with …?": the gap is the question's "what".
    .replace(/\s*…\s*\?/g, ` ${w.what}?`)
    // A trailing or lone ellipsis is a pause, not a word.
    .replace(/…/g, ', ')
  s = s.replace(/\s+([,.!?])/g, '$1').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').trim()
  return s
}

// Two languages in one sentence: the French lessons are taught in English ("What does ‘le chat’ mean?"), and one
// voice reading both says the French words as if they were English. So the sentence is cut into its English and
// French parts, each read by a voice of its own language (speak.ts). Pure (tested in spoken.test.ts).

/** Words that make the next word French too ("le bus", "un camping"). */
const FRENCH_BEFORE = new Set('le la les l un une des du de d au aux en mon ma mes ton ta tes sa ses ce cet cette ces notre votre nos vos leur leurs'.split(' '))
const ELISION = /^(l|d|j|qu|n|s|c|m|t)[’'][\p{L}]/u
const ACCENT = /[àâçéèêëîïôûùüÿœ]/

export function languageParts(text: string, main: Lang, other: Lang): { lang: Lang; text: string }[] {
  if (other !== 'fr' || main !== 'en') return [{ lang: main, text }]
  const tokens = [...text.matchAll(/[\p{L}]+(?:[’'][\p{L}]+)*|[^\p{L}]+/gu)].map((m) => m[0])
  const isWord = (t: string) => /\p{L}/u.test(t)
  const labelOf = (t: string): Lang | null => {
    const w = t.toLowerCase()
    if (ACCENT.test(w) || ELISION.test(w) || FRENCH.has(w)) return 'fr'
    if (EITHER.has(w)) return null
    return 'en'
  }
  const labels: (Lang | null)[] = tokens.map((t) => (isWord(t) ? labelOf(t) : null))
  // After a French article or determiner, a word is French too ("le bus").
  let prevWord = -1
  tokens.forEach((t, i) => {
    if (!isWord(t)) return
    if (prevWord >= 0 && labels[prevWord] === 'fr' && FRENCH_BEFORE.has(tokens[prevWord].toLowerCase().replace(/[’']$/, ''))) labels[i] = 'fr'
    prevWord = i
  })
  // Words in quotation marks go together: mostly French inside → all French.
  let open = -1
  tokens.forEach((t, i) => {
    if (isWord(t)) return
    for (const ch of t) {
      if ('‘“«'.includes(ch)) open = i
      else if ('’”»'.includes(ch) && open >= 0) {
        const inside = labels.slice(open + 1, i)
        const fr = inside.filter((l) => l === 'fr').length, en = inside.filter((l) => l === 'en').length
        if (fr > 0 && fr >= en) for (let k = open + 1; k < i; k++) if (isWord(tokens[k])) labels[k] = 'fr'
        open = -1
      }
    }
  })
  // A word of either language goes with the word before it (or, at the start, the word after it).
  let last: Lang | null = null
  tokens.forEach((t, i) => {
    // A new sentence starts afresh.
    if (!isWord(t)) {
      if (/[.!?]/.test(t)) last = null
      return
    }
    labels[i] = labels[i] ?? last ?? labels.slice(i + 1).find((l) => l) ?? main
    last = labels[i]
  })
  // Glue: punctuation and spaces stay with the part before them.
  const parts: { lang: Lang; text: string }[] = []
  tokens.forEach((t, i) => {
    const lang = labels[i] ?? parts.at(-1)?.lang ?? main
    if (parts.length && parts.at(-1)!.lang === lang) parts.at(-1)!.text += t
    else if (!isWord(t) && parts.length) parts.at(-1)!.text += t
    else parts.push({ lang, text: t })
  })
  return parts.map((p) => ({ ...p, text: p.text.trim() })).filter((p) => /[\p{L}\d]/u.test(p.text))
}
