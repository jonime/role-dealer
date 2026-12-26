import type { Seat } from '../games/types'
import type { Deal } from './deal'

type Session =
  | { phase: 'setup' }
  | (Deal & { phase: 'handoff' | 'reveal'; index: number })
  | (Deal & { phase: 'complete' | 'review' })

type Action =
  | 'reveal' | 'interrupt' | 'advance' | 'reset' | 'review' | 'hide review'
  | Deal

export const initialSession: Session = { phase: 'setup' }

export function startSession(deal: Deal): Session {
  return { ...deal, phase: 'handoff', index: 0 }
}

export function currentSeat(session: Session): Seat | undefined {
  return 'index' in session ? session.seats[session.index] : undefined
}

export function revealSeat(session: Session): Seat | undefined {
  return session.phase === 'reveal' ? session.seats[session.index] : undefined
}

export function transition(session: Session, action: Action): Session {
  if (typeof action === 'object') return startSession(action)
  if (action === 'reset') return initialSession
  if (session.phase === 'complete' && action === 'review') return { ...session, phase: 'review' }
  if (session.phase === 'review' && (action === 'interrupt' || action === 'hide review')) {
    return { ...session, phase: 'complete' }
  }
  if (session.phase === 'handoff' && action === 'reveal') return { ...session, phase: 'reveal' }
  if (session.phase !== 'reveal') return session
  if (action === 'interrupt') return { ...session, phase: 'handoff' }
  if (action === 'advance') {
    const { phase, index, ...deal } = session
    return index + 1 === deal.seats.length
      ? { ...deal, phase: 'complete' }
      : { ...deal, phase: 'handoff', index: index + 1 }
  }
  return session
}
