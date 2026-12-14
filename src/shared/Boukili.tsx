import { ExternalLink } from 'lucide-react'
import { useT } from '@/i18n'
import { Emoji } from './Emoji'

/** Boukili: free picture books in French from TFO (Ontario), for ages 4 and up. Its terms forbid copying the books or
 * showing the site inside another (framing), so we only link to it: it opens in a new tab. A grown-up makes a free
 * parent account there. Shown in Listen and watch and under the French skills. */
const BOUKILI_URL = 'https://app.boukili.ca/'

export function BoukiliCard({ compact = false }: { compact?: boolean }) {
  const T = useT()
  return (
    <section className={`card boukili ${compact ? 'compact' : ''}`}>
      <Emoji name="books" size={compact ? 56 : 100} />
      <h2>{T.boukili.title}</h2>
      <p>{T.boukili.text}</p>
      <p className="muted">{T.boukili.grownUps}</p>
      <button className={compact ? '' : 'big'} onClick={() => window.open(BOUKILI_URL, '_blank', 'noopener,noreferrer')}>
        {T.boukili.open} <ExternalLink size={18} aria-hidden="true" />
      </button>
    </section>
  )
}
