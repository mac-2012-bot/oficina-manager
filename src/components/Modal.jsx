import { useEffect } from 'react'
import { Ico } from './Ico'

export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div className="modal-title">{title}</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Fechar">
            <Ico.close />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="form-actions" style={{ margin: 0, padding: '0 24px 20px', border: 'none' }}>{footer}</div>}
      </div>
    </div>
  )
}
