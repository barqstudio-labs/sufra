import { useEffect, useRef } from 'react'

interface Props {
  open: boolean
  title: string
  body?: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

/** In-app dialog that replaces the browser's confirm(). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'امسح',
  cancelLabel = 'رجوع',
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open) {
      if (!el.open) el.showModal()
    } else if (el.open) {
      el.close()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="confirm"
      onCancel={e => {
        e.preventDefault()
        onCancel()
      }}
      onClose={() => {
        if (open) onCancel()
      }}
    >
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      <div className="confirm-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>{cancelLabel}</button>
        <button type="button" className="btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
