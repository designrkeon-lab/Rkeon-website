import type { MouseEvent, ReactNode } from 'react'
import type { LinkKind } from '../../lib/chatFormat'
import { goTo } from '../../lib/navigate'

// One style for every link in a Minerva reply: bold ink text at rest, plum with an underline on hover and
// keyboard focus. Underlines and rings are painted, not laid out, so nothing moves.
const cls =
  'rounded-sm font-semibold text-ink-primary no-underline decoration-current underline-offset-4 transition-colors hover:text-brand-plum hover:underline focus:outline-none focus-visible:text-brand-plum focus-visible:underline focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-1'

export default function ChatLink({ href, kind, children }: { href: string; kind: LinkKind; children: ReactNode }) {
  // Internal routes stay in the same tab, so the conversation state survives.
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    goTo(href)
  }
  if (kind === 'internal')
    return (
      <a href={href} onClick={onClick} className={cls}>
        {children}
      </a>
    )
  if (kind === 'external')
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    )
  return (
    <a href={href} className={cls}>
      {children}
    </a>
  )
}
