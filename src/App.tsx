import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { version } from '../package.json'
import { flushSync } from 'react-dom'
import { trackAppOpen, trackDeal, trackLanguageSelection } from './analytics'
import HoldButton from './HoldButton'
import { deal } from './engine/deal'
import { currentSeat, initialSession, revealSeat, transition } from './engine/session'
import { defaultGame, games, gamesByName } from './games/registry'
import type { LocationId, Role, Seat, Setup } from './games/types'
import LanguagePicker from './i18n/LanguagePicker'
import { loadLanguage, saveLanguage } from './i18n/preference'
import { translator, type Language } from './i18n/translate'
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

function PossibleLocations({ locations, t }: { locations: readonly LocationId[]; t: ReturnType<typeof translator> }) {
  return (
    <section className="panel stack" aria-labelledby="locations-title">
      <h2 id="locations-title">{t('locations')}</h2>
      <ul className="locations">
        {locations.map((location) => <li key={location}>{t(location)}</li>)}
      </ul>
    </section>
  )
}

export default function App() {
  const [language, setLanguage] = useState(loadLanguage)
  const initialLanguage = useRef(language)
  const t = translator(language)
  const [setup, setSetup] = useState(loadSetup)
  const setupChanged = useRef(false)
  const [session, send] = useReducer(transition, initialSession)
  const [dealError, setDealError] = useState(false)
  const update = useAppUpdate()
  const betweenGames = session.phase === 'setup' || session.phase === 'complete'
  const heading = useRef<HTMLHeadingElement>(null)
  const game = games.find(({ id }) => id === setup.gameId) ?? defaultGame
  const configuration = game.configure(setup)
  const presets = game.presets?.filter((preset) =>
    'roles' in game.configure({ ...setup, options: [...preset.options] }),
  )
  const selectedPreset = presets?.find((preset) =>
    preset.options.length === setup.options.length && preset.options.every((id) => setup.options.includes(id)),
  )
  const seat = currentSeat(session)
  const revealed = revealSeat(session)
  const info = revealed && 'seats' in session ? game.knowledge(session.seats, revealed, session.location) : undefined

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.title = translator(language)('playTitle')
  }, [language])

  useLayoutEffect(() => {
    heading.current?.focus()
  }, [session.phase, seat?.number])

  useEffect(() => {
    trackAppOpen(initialLanguage.current)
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

  function changeLanguage(next: Language) {
    if (session.phase !== 'setup' || next === language) return
    setLanguage(next)
    saveLanguage(next)
    trackLanguageSelection(next)
  }

  function changeSetup(next: Setup) {
    setupChanged.current = true
    setDealError(false)
    setSetup(next)
    saveSetup(next)
  }

  function revealPlayerLabel(
    player: Pick<Seat, 'number' | 'name'>,
    numberedLabel = t('player', { number: player.number }),
    includeSeatNumber = false,
  ) {
    if (!player.name) return numberedLabel
    const sharedName = 'seats' in session
      && session.seats.some((seat) => seat.number !== player.number
        && (seat.name || t('player', { number: seat.number })) === player.name)
    return includeSeatNumber || sharedName ? t('numberedName', { seat: numberedLabel, name: player.name }) : player.name
  }

  function begin() {
    if ('error' in configuration || update.applying) return
    try {
      send(deal(game, setup))
      setDealError(false)
    } catch {
      setDealError(true)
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
        <aside className="panel stack update-notice" aria-label={t('update')}>
          <div role="status">
            <h2>{update.applying ? t('updating') : update.available ? t('updateAvailable') : t('update')}</h2>
            {update.error && <p>{t('updateError')}</p>}
          </div>
          {session.phase === 'complete' ? (
            <>
              <p>{t('updateClearsDeal')}</p>
              <HoldButton label={t('holdUpdate')} confirmationLabel={t('confirmUpdate')} variant="secondary"
                disabled={update.applying || !update.available} onConfirm={() => void update.apply()} />
            </>
          ) : (
            <button type="button" className="secondary" disabled={update.applying || !update.available}
              onClick={() => void update.apply()}>{t('updateNow')}</button>
          )}
        </aside>
      )}

      {session.phase === 'setup' && (
        <form className="stack" onSubmit={(event) => { event.preventDefault(); begin() }}>
          {games.length > 1 && (
            <label className="field">
              {t('game')}
              <select value={game.id} onChange={(event) => {
                const playerCount = setupChanged.current ? setup.playerCount : undefined
                changeSetup({ ...loadSetup(undefined, event.target.value, playerCount), names: setup.names })
              }}>
                {gamesByName.map(({ id, name, minPlayers, maxPlayers, requiresModerator }) => (
                  <option key={id} value={id}>{
                    t(requiresModerator ? 'gameRangeModerator' : 'gameRange', { name, min: minPlayers, max: maxPlayers })
                  }</option>
                ))}
              </select>
            </label>
          )}
          <LanguagePicker language={language} onSelect={changeLanguage} />
          <section className="panel stack" aria-label={t('players')}>
            <label className="count-field">
              {t('playerCount')}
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
            {game.setupNote && <p>{t(game.setupNote)}</p>}
            <details>
              <summary>{t('playerNames')} <small>{t('optional')}</small></summary>
              <div className="name-fields">
                {Array.from({ length: setup.playerCount }, (_, index) => (
                  <label className="field" key={index}>
                    {t('player', { number: index + 1 })}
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
            <legend>{t('optionalRoles')}</legend>
            {presets && presets.length > 0 && (
              <div className="role-presets">
                <label className="field">
                  {t('suggestedRoles')}
                  <select value={selectedPreset?.id ?? ''} aria-describedby={selectedPreset ? 'preset-description' : undefined}
                    onChange={(event) => {
                      const preset = presets.find(({ id }) => id === event.target.value)
                      if (preset) changeSetup({ ...setup, options: [...preset.options] })
                    }}>
                    <option value="" disabled>{t('custom')}</option>
                    {presets.map(({ id, name }) => <option key={id} value={id}>{t(name)}</option>)}
                  </select>
                </label>
                <div className="preset-descriptions">
                  {presets.map((preset) => (
                    <small key={preset.id}
                      id={preset === selectedPreset ? 'preset-description' : undefined}
                      aria-hidden={preset === selectedPreset ? undefined : true}>
                      {t(preset.description)}
                    </small>
                  ))}
                </div>
              </div>
            )}
            {game.options.map(({ id, name, description }) => (
              <label className="option" key={id}>
                <span><strong id={`name-${id}`}>{t(name)}</strong><small id={`description-${id}`}>{t(description)}</small></span>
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

          {'error' in configuration ? <p className="error" role="status">{typeof configuration.error === 'string'
            ? t(configuration.error)
            : t(configuration.error.key, configuration.error.values)}</p> : (
            <section className="panel composition" aria-labelledby="composition-title">
              <h2 id="composition-title">{t('composition')}</h2>
              {[...new Set(configuration.roles.map(({ alignment }) => alignment))].map((alignment) => {
                const counts = composition(configuration.roles.filter((role) => role.alignment === alignment))
                return (
                  <div className="team" key={alignment}>
                    {alignment && <h3>{t('teamCount', { count: counts.reduce((sum, role) => sum + role.count, 0), team: t(alignment) })}</h3>}
                    <p>{counts.map(({ role, count }) => count > 1 || !alignment ? t('countRole', { count, role: t(role.name) }) : t(role.name)).join(', ')}</p>
                  </div>
                )
              })}
            </section>
          )}
          <button type="submit" className="primary" disabled={'error' in configuration || update.applying}>{t('deal')}</button>
          {game.locations && <PossibleLocations locations={game.locations} t={t} />}
        </form>
      )}

      <InstallApp show={session.phase === 'setup'} t={t} />
      {session.phase === 'setup' && (
        <footer className="setup-footer">
          <p>v{version}</p>
          <a href={`${import.meta.env.BASE_URL}privacy/`}>{t('privacy')}</a>
          <a href="https://github.com/jonime/role-dealer" target="_blank" rel="noopener noreferrer">GitHub</a>
        </footer>
      )}

      {session.phase === 'handoff' && seat && (
        <section className="stage stack">
          <p className="progress">{t('progress', { number: seat.number, total: setup.playerCount })}</p>
          <h1 tabIndex={-1} ref={heading}>{t('passTo', { player: seat.name || t('player', { number: seat.number }) })}</h1>
          <p>{t('handoff')}</p>
          <HoldButton label={t('holdReveal')} confirmationLabel={t('confirmReveal')} onConfirm={() => send('reveal')} />
        </section>
      )}

      {revealed && info && (
        <section className="stage stack">
          <p className="progress">
            {revealPlayerLabel(revealed, t('progress', { number: revealed.number, total: setup.playerCount }))}
          </p>
          <div className="panel private-card stack" data-private>
            {revealed.role.alignment && <p className="alignment">{t(revealed.role.alignment)}</p>}
            <h1 tabIndex={-1} ref={heading}>{t(revealed.role.name)}</h1>
            <p>{t(revealed.role.description)}</p>
            {(info.message || info.players.length > 0) && (
              <div className="role-clues stack">
                {info.message && <p>{typeof info.message === 'string' ? t(info.message) : t(info.message.key, { place: t(info.message.place) })}</p>}
                {info.players.length > 0 && (
                  <ul className="knowledge">
                    {info.players.map((player) => (
                      <li key={player.number}>
                        {player.roleName
                          ? t('playerWithRole', { player: revealPlayerLabel(player), role: t(player.roleName) })
                          : revealPlayerLabel(player)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <button className="primary hide-pass" onClick={() => send('advance')}>{t('hidePass')}</button>
        </section>
      )}

      {session.phase === 'complete' && (
        <section className="stage stack">
          <h1 tabIndex={-1} ref={heading}>{t('ready')}</h1>
          <p>{t(game.handoffNote ?? 'everyoneReady')}</p>
          {game.locations && <PossibleLocations locations={game.locations} t={t} />}
          <div className="stack">
            <p>{t('reviewHint')}</p>
            <HoldButton label={t('holdReview')} confirmationLabel={t('confirmReview')}
              disabled={update.applying} onConfirm={() => send('review')} />
          </div>
          <HoldButton label={t('holdRedeal')} confirmationLabel={t('confirmRedeal')}
            variant="secondary" disabled={update.applying} onConfirm={begin} />
          <HoldButton label={t('holdSetup')} confirmationLabel={t('confirmSetup')} variant="secondary"
            disabled={update.applying} onConfirm={() => { setDealError(false); send('reset') }} />
        </section>
      )}

      {session.phase === 'review' && (
        <section className="stage stack">
          <h1 tabIndex={-1} ref={heading}>{t('allRoles')}</h1>
          {session.location && <p>{t('location', { place: t(session.location) })}</p>}
          <ul className="panel role-review" role="list" aria-label={t('dealtRoles')}>
            {session.seats.map((player) => {
              const role = t(player.role.name)
              const team = player.role.alignment && t(player.role.alignment)
              return (
                <li key={player.number}>
                  <strong>{revealPlayerLabel(player, undefined, Boolean(session.location))}</strong>
                  <span>{team ? (game.teamOnlyRoles ? team : t('roleWithTeam', { role, team })) : role}</span>
                </li>
              )
            })}
          </ul>
          <button className="primary" onClick={() => send('hide review')}>{t('hideRoles')}</button>
        </section>
      )}

      {dealError && <p className="error" role="alert">{t('dealError')}</p>}
    </main>
  )
}
