import type { MouseEvent } from 'react'
import { goTo } from '../lib/navigate'
import Orb from './minerva/Orb'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Floating orb on the main site. A real link to /minerva, below the cart drawer and product modal (z-50).
export default function MinervaLauncher() {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser handle new-tab clicks.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    const orb = e.currentTarget.querySelector('.minerva-orb-box')
    if (!orb || reducedMotion() || typeof document.body.animate !== 'function') return goTo('/minerva')
    const r = orb.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy))

    // A pale circle grows from the orb until it fills the screen, then fades out on the new page.
    const veil = document.createElement('div')
    Object.assign(veil.style, {
      position: 'fixed',
      left: `${cx - radius}px`,
      top: `${cy - radius}px`,
      width: `${radius * 2}px`,
      height: `${radius * 2}px`,
      borderRadius: '50%',
      background: '#FAF8F9',
      zIndex: '9999',
      pointerEvents: 'none',
    })
    document.body.appendChild(veil)
    veil.animate([{ transform: `scale(${r.width / 2 / radius})` }, { transform: 'scale(1)' }], {
      duration: 450,
      easing: 'cubic-bezier(.55,.085,.68,.53)',
      fill: 'forwards',
    })

    // Timers, not animation callbacks, so a throttled or hidden tab still changes route and drops the veil.
    window.setTimeout(() => {
      goTo('/minerva')
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 100, fill: 'forwards' })
      window.setTimeout(() => veil.remove(), 420)
    }, 460)
  }

  return (
    <a
      href="/minerva"
      onClick={onClick}
      aria-label="Chat with Minerva"
      className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-plum focus-visible:ring-offset-2 md:bottom-6 md:right-6"
    >
      <span className="hidden rounded-full border border-surface-border bg-white/95 px-4 py-2 text-left shadow-md backdrop-blur-sm sm:block">
        <span className="block text-sm font-semibold leading-tight text-ink-primary">Ask Minerva</span>
        <span className="block text-[11px] leading-tight text-ink-muted">Products, orders &amp; contact</span>
      </span>
      <span className="minerva-orb-box block h-14 w-14 md:h-16 md:w-16">
        <Orb />
      </span>
    </a>
  )
}
