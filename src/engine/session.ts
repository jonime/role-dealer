import type { Seat } from '../games/types'

type Session =
  | { phase: 'setup' }
  | { phase: 'handoff' | 'reveal'; seats: readonly Seat[]; index: number }
  | { phase: 'complete' | 'review'; seats: readonly Seat[] }

type Action =
  | 'reveal' | 'interrupt' | 'advance' | 'reset' | 'review' | 'hide review'
  | { seats: readonly Seat[] }

export const initialSession: Session = { phase: 'setup' }

export function startSession(seats: readonly Seat[]): Session {
  return { phase: 'handoff', seats, index: 0 }
}

export function currentSeat(session: Session): Seat | undefined {
  return 'index' in session ? session.seats[session.index] : undefined
}

export function revealSeat(session: Session): Seat | undefined {
  return session.phase === 'reveal' ? session.seats[session.index] : undefined
}

export function transition(session: Session, action: Action): Session {
  if (typeof action === 'object') return startSession(action.seats)
  if (action === 'reset') return initialSession
  if (session.phase === 'complete' && action === 'review') return { ...session, phase: 'review' }
  if (session.phase === 'review' && (action === 'interrupt' || action === 'hide review')) {
    return { ...session, phase: 'complete' }
  }
  if (session.phase === 'handoff' && action === 'reveal') return { ...session, phase: 'reveal' }
  if (session.phase !== 'reveal') return session
  if (action === 'interrupt') return { ...session, phase: 'handoff' }
  if (action === 'advance') {
    const index = session.index + 1
    return index === session.seats.length
      ? { phase: 'complete', seats: session.seats }
      : { ...session, phase: 'handoff', index }
  }
  return session
}
