import { ExternalLink } from 'lucide-react'
import { useT } from '@/i18n'
import { Emoji } from './Emoji'

/** Boukili: free picture books in French from TFO (Ontario), for ages 4 and up. Its terms forbid copying the books or
 * showing the site inside another (framing), so we only link to it: it opens in a new tab. It has no guest reading: a
 * grown-up makes a free parent account first, then signs in. Shown in Listen and watch and under the French skills. */
const BOUKILI_URL = 'https://app.boukili.ca/'
/** Its sign-up page, where a grown-up picks "Je suis parent" (or "Je suis enseignant"). */
const SIGN_UP_URL = 'https://app.boukili.ca/inscription/1'
const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

export function BoukiliCard({ compact = false }: { compact?: boolean }) {
  const T = useT()
  return (
    <section className={`card boukili ${compact ? 'compact' : ''}`}>
      <Emoji name="books" size={compact ? 56 : 100} />
      <h2>{T.boukili.title}</h2>
      <p>{T.boukili.text}</p>
      <p className="muted">{T.boukili.grownUps}</p>
      <div className="boukili-buttons">
        <button className={compact ? '' : 'big'} onClick={() => open(SIGN_UP_URL)}>
          {T.boukili.signUp} <ExternalLink size={18} aria-hidden="true" />
        </button>
        <button className={compact ? 'secondary' : 'big secondary'} onClick={() => open(BOUKILI_URL)}>
          {T.boukili.signIn} <ExternalLink size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
