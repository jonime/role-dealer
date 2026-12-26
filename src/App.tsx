import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { version } from '../package.json'
import { flushSync } from 'react-dom'
import { trackAppOpen, trackDeal } from './analytics'
import HoldButton from './HoldButton'
import { deal } from './engine/deal'
import { currentSeat, initialSession, revealSeat, transition } from './engine/session'
import { games } from './games/registry'
import type { Role, Seat, Setup } from './games/types'
import InstallApp from './pwa/InstallApp'
import { useAppUpdate } from './pwa/useAppUpdate'
import { loadSetup, maxNameLength, saveSetup } from './storage/preferences'

function composition(roles: readonly Role[]) {
  const counts = new Map<string, { role: Role; count: number }>()
  for (const role of roles) {
    const existing = counts.get(role.id)
    counts.set(role.id, { role, count: (existing?.count ?? 0) + 1 })
  }
  return [...counts.values()]
}

export default function App() {
  const [setup, setSetup] = useState(loadSetup)
  const [session, send] = useReducer(transition, initialSession)
  const [dealError, setDealError] = useState('')
  const update = useAppUpdate()
  const betweenGames = session.phase === 'setup' || session.phase === 'complete'
  const heading = useRef<HTMLHeadingElement>(null)
  const game = games.find(({ id }) => id === setup.gameId) ?? games[0]
  const configuration = game.configure(setup)
  const presets = game.presets?.filter((preset) =>
    'roles' in game.configure({ ...setup, options: [...preset.options] }),
  )
  const selectedPreset = presets?.find((preset) =>
    preset.options.length === setup.options.length && preset.options.every((id) => setup.options.includes(id)),
  )
  const seat = currentSeat(session)
  const revealed = revealSeat(session)
  const info = revealed && 'seats' in session ? game.knowledge(session.seats, revealed) : undefined

  useLayoutEffect(() => {
    heading.current?.focus()
  }, [session.phase, seat?.number])

  useEffect(() => {
    trackAppOpen()
  }, [])

  useEffect(() => {
    function hide() {
      flushSync(() => send('interrupt'))
    }
    function onVisibilityChange() {
      if (document.hidden) hide()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', hide)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', hide)
    }
  }, [])

  function changeSetup(next: Setup) {
    setDealError('')
    setSetup(next)
    saveSetup(next)
  }

  function revealPlayerLabel(player: Pick<Seat, 'number' | 'name'>, numberedLabel = `Player ${player.number}`) {
    if (!setup.names[player.number - 1]?.trim()) return numberedLabel
    const sharedName = 'seats' in session
      && session.seats.some((seat) => seat.number !== player.number && seat.name === player.name)
    return sharedName ? `${numberedLabel} · ${player.name}` : player.name
  }

  function begin() {
    if ('error' in configuration || update.applying) return
    try {
      send({ seats: deal(game, setup) })
      setDealError('')
    } catch {
      setDealError('Couldn’t deal roles. Try again in a browser on HTTPS or localhost.')
      return
    }
    trackDeal(game.id)
  }

  return (
    <main>
      <header className="brand">
        <img alt="" width="42" height="42" src={`${import.meta.env.BASE_URL}icons/dealer-192.png`} />
        {session.phase === 'setup'
          ? <h1 tabIndex={-1} ref={heading}>Role Dealer</h1>
          : <span>Role Dealer</span>}
      </header>

      {betweenGames && (update.available || update.applying || update.error) && (
        <aside className="panel stack update-notice" aria-label="App update">
          <div role="status">
            <h2>{update.applying ? 'Updating…' : update.available ? 'Update available' : 'App update'}</h2>
            {update.error && <p>Couldn’t apply the update. Try again when you’re online.</p>}
          </div>
          {session.phase === 'complete' ? (
            <>
              <p>Updating clears the current deal.</p>
              <HoldButton label="Hold to update" confirmationLabel="Confirm update" variant="secondary"
                disabled={update.applying || !update.available} onConfirm={() => void update.apply()} />
            </>
          ) : (
            <button type="button" className="secondary" disabled={update.applying || !update.available}
              onClick={() => void update.apply()}>Update now</button>
          )}
        </aside>
      )}

      {session.phase === 'setup' && (
        <form className="stack" onSubmit={(event) => { event.preventDefault(); begin() }}>
          {games.length > 1 && (
            <label className="field">
              Game
              <select value={game.id} onChange={(event) => {
                changeSetup({ ...loadSetup(undefined, event.target.value, setup.playerCount), names: setup.names })
              }}>
                {games.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          )}
          <section className="panel stack" aria-label="Players">
            <label className="count-field">
              Player count
              <select value={setup.playerCount} onChange={(event) => {
                const playerCount = Number(event.target.value)
                changeSetup({ ...setup, playerCount })
              }}>
                {Array.from({ length: game.maxPlayers - game.minPlayers + 1 }, (_, index) => {
                  const count = game.minPlayers + index
                  return <option key={count} value={count}>{count}</option>
                })}
              </select>
            </label>
            {game.setupNote && <p>{game.setupNote}</p>}
            <details>
              <summary>Player names <small>Optional</small></summary>
              <div className="name-fields">
                {Array.from({ length: setup.playerCount }, (_, index) => (
                  <label className="field" key={index}>
                    Player {index + 1}
                    <input type="text" maxLength={maxNameLength} autoComplete="off" value={setup.names[index] ?? ''}
                      onChange={(event) => {
                        const names = Array.from({ length: Math.max(setup.playerCount, setup.names.length) }, (_, i) =>
                          i === index ? event.target.value : setup.names[i] ?? '',
                        )
                        changeSetup({ ...setup, names })
                      }} />
                  </label>
                ))}
              </div>
            </details>
          </section>

          {game.options.length > 0 && <fieldset className="panel options">
            <legend>Optional roles</legend>
            {presets && presets.length > 0 && (
              <div className="role-presets">
                <label className="field">
                  Suggested roles
                  <select value={selectedPreset?.id ?? ''} aria-describedby={selectedPreset ? 'preset-description' : undefined}
                    onChange={(event) => {
                      const preset = presets.find(({ id }) => id === event.target.value)
                      if (preset) changeSetup({ ...setup, options: [...preset.options] })
                    }}>
                    <option value="" disabled>Custom</option>
                    {presets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </label>
                <div className="preset-descriptions">
                  {presets.map((preset) => (
                    <small key={preset.id}
                      id={preset === selectedPreset ? 'preset-description' : undefined}
                      aria-hidden={preset === selectedPreset ? undefined : true}>
                      {preset.description}
                    </small>
                  ))}
                </div>
              </div>
            )}
            {game.options.map(({ id, name, description }) => (
              <label className="option" key={id}>
                <span><strong id={`name-${id}`}>{name}</strong><small id={`description-${id}`}>{description}</small></span>
                <input type="checkbox" aria-labelledby={`name-${id}`} aria-describedby={`description-${id}`}
                  checked={setup.options.includes(id)} onChange={(event) => {
                  const options = event.target.checked
                    ? [...setup.options, id]
                    : setup.options.filter((option) => option !== id)
                  changeSetup({ ...setup, options })
                }} />
              </label>
            ))}
          </fieldset>}

          {'error' in configuration ? <p className="error" role="status">{configuration.error}</p> : (
            <section className="panel composition" aria-labelledby="composition-title">
              <h2 id="composition-title">Role composition</h2>
              {[...new Set(configuration.roles.map(({ alignment }) => alignment))].map((alignment) => {
                const counts = composition(configuration.roles.filter((role) => role.alignment === alignment))
                return (
                  <div className="team" key={alignment}>
                    <h3>{counts.reduce((sum, { count }) => sum + count, 0)} {alignment}</h3>
                    <p>{counts.map(({ role, count }) => count > 1 ? `${count} × ${role.name}` : role.name).join(', ')}</p>
                  </div>
                )
              })}
            </section>
          )}
          <button type="submit" className="primary" disabled={'error' in configuration || update.applying}>Deal roles</button>
        </form>
      )}

      <InstallApp show={session.phase === 'setup'} />
      {session.phase === 'setup' && (
        <>
          <div className="setup-footer">
            <p>v{version}</p>
            <a href="https://github.com/jonime/role-dealer" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
          <details className="privacy-notice">
            <summary>Privacy</summary>
            <p>When analytics is enabled on roledealer.app, Umami Cloud receives an event when you open the app
              or deal a game, including which game you dealt. Umami processes your IP address and browser user agent to estimate location,
              infer browser and device type, and group events into sessions. Analytics uses no cookies or device
              storage, respects Do Not Track, and sends no player names, settings or role assignments.</p>
          </details>
        </>
      )}

      {session.phase === 'handoff' && seat && (
        <section className="stage stack">
          <p className="progress">Player {seat.number} of {setup.playerCount}</p>
          <h1 tabIndex={-1} ref={heading}>Pass to {seat.name}</h1>
          <p>When you have the phone to yourself, hold and release to see your role.</p>
          <HoldButton label="Hold to reveal" confirmationLabel="Confirm reveal" onConfirm={() => send('reveal')} />
        </section>
      )}

      {revealed && info && (
        <section className="stage stack">
          <p className="progress">
            {revealPlayerLabel(revealed, `Player ${revealed.number} of ${setup.playerCount}`)}
          </p>
          <div className="panel private-card stack" data-private>
            <p className="alignment">{revealed.role.alignment}</p>
            <h1 tabIndex={-1} ref={heading}>{revealed.role.name}</h1>
            <p>{info.message}</p>
            {info.players.length > 0 && (
              <ul className="knowledge">
                {info.players.map((player) => (
                  <li key={player.number}>
                    {revealPlayerLabel(player)}{player.roleName && ` · ${player.roleName}`}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button className="primary hide-pass" onClick={() => send('advance')}>Hide &amp; pass</button>
        </section>
      )}

      {session.phase === 'complete' && (
        <section className="stage stack">
          <h1 tabIndex={-1} ref={heading}>Ready to play</h1>
          <p>{game.handoffNote ?? 'Everyone has seen their role.'}</p>
          <div className="stack">
            <p>When your game ends, you can reveal everyone’s roles.</p>
            <HoldButton label="Hold to reveal all roles" confirmationLabel="Confirm reveal all roles"
              disabled={update.applying} onConfirm={() => send('review')} />
          </div>
          <HoldButton label="Hold for new game" confirmationLabel="Confirm new game"
            variant="secondary" disabled={update.applying} onConfirm={begin} />
          <HoldButton label="Hold to change setup" confirmationLabel="Confirm change setup" variant="secondary"
            disabled={update.applying} onConfirm={() => { setDealError(''); send('reset') }} />
        </section>
      )}

      {session.phase === 'review' && (
        <section className="stage stack">
          <h1 tabIndex={-1} ref={heading}>All roles</h1>
          <ul className="panel role-review" role="list" aria-label="Dealt roles">
            {session.seats.map((player) => (
              <li key={player.number}>
                <strong>{revealPlayerLabel(player)}</strong>
                <span>{game.teamOnlyRoles ? player.role.alignment : `${player.role.name} · ${player.role.alignment}`}</span>
              </li>
            ))}
          </ul>
          <button className="primary" onClick={() => send('hide review')}>Hide roles</button>
        </section>
      )}

      {dealError && <p className="error" role="alert">{dealError}</p>}
    </main>
  )
}
