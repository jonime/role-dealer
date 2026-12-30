import { describe, expect, it } from 'vitest'
import type { Seat } from '../games/types'
import { currentSeat, initialSession, revealSeat, startSession, transition } from './session'

const seats: Seat[] = [
  { number: 1, name: 'Alex', role: { id: 'a', name: 'role.avalon.merlin', alignment: 'team.good', description: 'role.avalon.merlin.description' } },
  { number: 2, name: 'Sam', role: { id: 'b', name: 'role.avalon.assassin', alignment: 'team.evil', description: 'role.avalon.assassin.description' } },
]

describe('RD-06–RD-09 and RD-11 session', () => {
  it('requires an explicit reveal and hides without advancing on interruption', () => {
    const first = startSession({ seats })
    expect(revealSeat(first)).toBeUndefined()
    const reveal = transition(first, 'reveal')
    expect(revealSeat(reveal)).toBe(seats[0])
    const hidden = transition(reveal, 'interrupt')
    expect(revealSeat(hidden)).toBeUndefined()
    expect(currentSeat(hidden)).toBe(seats[0])
    expect(transition(hidden, 'advance')).toBe(hidden)
    expect(revealSeat(transition(hidden, 'reveal'))).toBe(seats[0])
  })

  it('keeps the deal hidden at completion and only opens it for review', () => {
    const first = transition(startSession({ seats }), 'reveal')
    const second = transition(first, 'advance')
    expect(currentSeat(second)).toBe(seats[1])
    expect(revealSeat(second)).toBeUndefined()
    const complete = transition(transition(second, 'reveal'), 'advance')
    expect(complete).toEqual({ phase: 'complete', seats })
    expect(currentSeat(complete)).toBeUndefined()
    expect(revealSeat(complete)).toBeUndefined()
    expect(transition(complete, 'reveal')).toBe(complete)
    const review = transition(complete, 'review')
    expect(review).toEqual({ phase: 'review', seats })
    expect(transition(review, 'interrupt')).toEqual(complete)
    expect(transition(review, 'hide review')).toEqual(complete)
    expect(transition(complete, 'reset')).toEqual(initialSession)
    const newSeats = [...seats].reverse()
    expect(transition(complete, { seats: newSeats })).toEqual(startSession({ seats: newSeats }))
  })

  it('starts fresh and clears a session when changing setup', () => {
    const reveal = transition(startSession({ seats }), 'reveal')
    expect(transition(reveal, 'reset')).toEqual(initialSession)
    expect(initialSession).toEqual({ phase: 'setup' })
    expect(startSession({ seats })).toMatchObject({ phase: 'handoff', index: 0 })
  })
})
