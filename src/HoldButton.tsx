import { useEffect, useRef, useState, type PointerEvent } from 'react'

const holdDuration = 600

function insideButton(event: PointerEvent<HTMLButtonElement>) {
  const box = event.currentTarget.getBoundingClientRect()
  return event.clientX >= box.left && event.clientX <= box.right
    && event.clientY >= box.top && event.clientY <= box.bottom
}

type HoldButtonProps = {
  label: string
  confirmationLabel: string
  onConfirm: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}

export default function HoldButton({
  label, confirmationLabel, onConfirm, variant = 'primary', disabled = false,
}: HoldButtonProps) {
  const press = useRef<{ pointerId: number; started: number } | null>(null)
  const [holding, setHolding] = useState(false)
  const [confirming, setConfirming] = useState(false)

  function cancelHold() {
    press.current = null
    setHolding(false)
  }

  function reset() {
    cancelHold()
    setConfirming(false)
  }

  useEffect(() => {
    document.addEventListener('visibilitychange', reset)
    window.addEventListener('pagehide', reset)
    window.addEventListener('blur', reset)
    return () => {
      document.removeEventListener('visibilitychange', reset)
      window.removeEventListener('pagehide', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])

  function startHold(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || document.hidden) return
    setConfirming(false)
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = { pointerId: event.pointerId, started: event.timeStamp }
    setHolding(true)
  }

  function finishHold(event: PointerEvent<HTMLButtonElement>) {
    const current = press.current
    if (current?.pointerId !== event.pointerId) return
    cancelHold()
    if (!disabled && !document.hidden && insideButton(event) && event.timeStamp - current.started >= holdDuration) {
      onConfirm()
    }
  }

  function cancelPointer(event: PointerEvent<HTMLButtonElement>) {
    if (press.current?.pointerId === event.pointerId) cancelHold()
  }

  return (
    <button
      type="button"
      className={`${variant} hold-button`}
      disabled={disabled}
      onPointerDown={startHold}
      onPointerMove={(event) => { if (!insideButton(event)) cancelPointer(event) }}
      onPointerUp={finishHold}
      onPointerCancel={cancelPointer}
      onLostPointerCapture={cancelPointer}
      onContextMenu={(event) => event.preventDefault()}
      onBlur={reset}
      onKeyDown={(event) => {
        if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
      }}
      onClick={(event) => {
        // Keyboard and assistive activation dispatch a click without a pointer click count.
        if (event.detail !== 0 || document.hidden || press.current) return
        if (confirming) onConfirm()
        else setConfirming(true)
      }}
    >
      {holding && (
        <span className="hold-progress" style={{ animationDuration: `${holdDuration}ms` }} aria-hidden="true" />
      )}
      <span>{confirming ? confirmationLabel : label}</span>
    </button>
  )
}
