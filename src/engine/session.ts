import type { Seat } from '../games/types'

type Session =
  | { phase: 'setup' | 'complete' }
  | { phase: 'handoff' | 'reveal'; seats: readonly Seat[]; index: number }

type Action =
  | 'reveal' | 'interrupt' | 'advance' | 'reset'
  | { seats: readonly Seat[] }

export const initialSession: Session = { phase: 'setup' }

export function startSession(seats: readonly Seat[]): Session {
  return { phase: 'handoff', seats, index: 0 }
}

export function currentSeat(session: Session): Seat | undefined {
  return 'seats' in session ? session.seats[session.index] : undefined
}

export function revealSeat(session: Session): Seat | undefined {
  return session.phase === 'reveal' ? session.seats[session.index] : undefined
}

export function transition(session: Session, action: Action): Session {
  if (typeof action === 'object') return startSession(action.seats)
  if (action === 'reset') return initialSession
  if (session.phase === 'handoff' && action === 'reveal') return { ...session, phase: 'reveal' }
  if (session.phase !== 'reveal') return session
  if (action === 'interrupt') return { ...session, phase: 'handoff' }
  if (action === 'advance') {
    const index = session.index + 1
    return index === session.seats.length
      ? { phase: 'complete' }
      : { ...session, phase: 'handoff', index }
  }
  return session
}
