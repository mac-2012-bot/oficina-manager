import { useState, useRef, useEffect } from 'react'
import { Ico } from './Ico'
import { getNotifications } from '../lib/notifications'
import { fmt } from '../lib/fmt'

const TYPE_COLOR = {
  info: 'var(--st-info)',
  warn: 'var(--c-rust)',
  bad: 'var(--st-bad)',
  ok: 'var(--st-ok)',
}

export function NotificationBell({ data, onNav }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const notifs = getNotifications(data)

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    window.addEventListener('mousedown', onClick)
    return () => window.removeEventListener('mousedown', onClick)
  }, [])

  const handleClick = (n) => {
    if (n.link) {
      onNav(n.link)
      setOpen(false)
    }
  }

  return (
    <div className="notif" ref={wrapRef}>
      <button
        className={`icon-btn ghost notif-btn ${notifs.length > 0 ? 'has' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="Notificações"
      >
        {Ico.bell()}
        {notifs.length > 0 && <span className="notif-dot">{notifs.length > 9 ? '9+' : notifs.length}</span>}
      </button>

      {open && (
        <div className="notif-panel">
          <div className="notif-head">
            <div className="notif-title">Notificações</div>
            <div className="notif-count">{notifs.length}</div>
          </div>
          <div className="notif-list">
            {notifs.length === 0 && (
              <div className="notif-empty">
                <div className="notif-empty-ico">{Ico.check()}</div>
                <div>Tudo em ordem</div>
                <div className="notif-empty-sub">Sem alertas pendentes</div>
              </div>
            )}
            {notifs.map(n => (
              <button
                key={n.id}
                className={`notif-item type-${n.type}`}
                onClick={() => handleClick(n)}
              >
                <div className="notif-item-bar" style={{ background: TYPE_COLOR[n.type] }} />
                <div className="notif-item-ico" style={{ color: TYPE_COLOR[n.type] }}>
                  {Ico[n.icon]?.() || Ico.bell()}
                </div>
                <div className="notif-item-body">
                  <div className="notif-item-title">{n.title}</div>
                  <div className="notif-item-text">{n.body}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
