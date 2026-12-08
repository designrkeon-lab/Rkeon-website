// The site uses its own small router in App.tsx. Code outside App's tree props asks it to move with this event.
export const NAVIGATE_EVENT = 'rkeon:navigate'

/** Go to an internal path, e.g. '/shop/eyecojic'. The page does not reload, so the conversation survives. */
export function goTo(path: string) {
  window.dispatchEvent(new CustomEvent<string>(NAVIGATE_EVENT, { detail: path }))
}
