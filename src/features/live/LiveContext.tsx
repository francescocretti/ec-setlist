import { createContext, type ReactElement, type ReactNode, use } from 'react'

import type { LiveControls } from './useLiveSession'

const LiveContext = createContext<LiveControls | null>(null)

/** Shares one Live between its two views (RF-22, RF-24). */
export const LiveProvider = (
  { live, children }: { live: LiveControls, children: ReactNode },
): ReactElement => <LiveContext value={live}>{children}</LiveContext>

export const useLive = (): LiveControls => {
  const live = use(LiveContext)
  if (live === null) {
    throw new Error('useLive outside LiveProvider')
  }
  return live
}
