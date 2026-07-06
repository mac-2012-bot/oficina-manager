import { useEffect, useState } from 'react'

export function Toast({ message, onDone, duration = 2400 }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); onDone?.() }, duration)
    return () => clearTimeout(t)
  }, [duration, onDone])
  if (!visible || !message) return null
  return <div className="toast" role="status">{message}</div>
}

export function useToast() {
  const [msg, setMsg] = useState(null)
  const show = (m) => setMsg(m)
  const node = <Toast message={msg} onDone={() => setMsg(null)} />
  return { show, node }
}
