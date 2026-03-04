import { useState } from 'react'

// ── Button ──────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, icon, style, ...props }) {
  const styles = {
    display: 'inline-flex', alignItems: 'center', gap: '7px',
    fontFamily: 'var(--font)', fontWeight: 500, cursor: props.disabled || loading ? 'not-allowed' : 'pointer',
    border: 'none', borderRadius: 'var(--radius)', transition: 'all var(--transition)',
    whiteSpace: 'nowrap',
    ...(size === 'sm' ? { padding: '6px 12px', fontSize: '0.8rem' } :
        size === 'lg' ? { padding: '12px 24px', fontSize: '1rem' } :
        { padding: '9px 18px', fontSize: '0.875rem' }),
    ...(variant === 'primary' ? {
      background: 'var(--accent)', color: '#fff',
      boxShadow: '0 1px 3px rgba(45,106,79,0.3)',
    } : variant === 'secondary' ? {
      background: 'var(--surface-2)', color: 'var(--text)',
      border: '1px solid var(--border)',
    } : variant === 'danger' ? {
      background: 'var(--danger)', color: '#fff',
    } : variant === 'ghost' ? {
      background: 'transparent', color: 'var(--text-2)',
    } : {}),
    opacity: (props.disabled || loading) ? 0.6 : 1,
    ...style,
  }
  return (
    <button style={styles} {...props}>
      {loading ? <Spinner size={14} /> : icon}
      {children}
    </button>
  )
}

// ── Input ──────────────────────────────────────────────
export function Input({ label, error, icon, style, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', display: 'flex' }}>{icon}</span>}
        <input style={{
          width: '100%', padding: icon ? '9px 12px 9px 34px' : '9px 12px',
          border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
          borderRadius: 'var(--radius)', fontSize: '0.875rem', background: 'var(--surface)',
          color: 'var(--text)', outline: 'none', transition: 'border var(--transition)',
          ...style,
        }}
        onFocus={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'var(--border)'}
        {...props} />
      </div>
      {error && <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>{error}</span>}
    </div>
  )
}

// ── Select ──────────────────────────────────────────────
export function Select({ label, error, children, style, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {label && <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>}
      <select style={{
        width: '100%', padding: '9px 12px', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)', fontSize: '0.875rem', background: 'var(--surface)',
        color: 'var(--text)', outline: 'none', cursor: 'pointer', ...style,
      }} {...props}>{children}</select>
      {error && <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>{error}</span>}
    </div>
  )
}

// ── Card ──────────────────────────────────────────────
export function Card({ children, style, onClick, hover }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '20px',
      boxShadow: hovered && hover ? 'var(--shadow-md)' : 'var(--shadow)',
      transition: 'all var(--transition)', cursor: onClick ? 'pointer' : 'default',
      transform: hovered && hover ? 'translateY(-1px)' : 'none',
      ...style,
    }}
    onClick={onClick}
    onMouseEnter={() => setHovered(true)}
    onMouseLeave={() => setHovered(false)}
    >{children}</div>
  )
}

// ── Badge ──────────────────────────────────────────────
export function Badge({ children, variant = 'default' }) {
  const colors = {
    default: { bg: 'var(--surface-2)', color: 'var(--text-2)' },
    success: { bg: 'var(--accent-light)', color: 'var(--accent)' },
    danger: { bg: 'var(--danger-light)', color: 'var(--danger)' },
    warning: { bg: 'var(--warning-light)', color: 'var(--warning)' },
    info: { bg: 'var(--info-light)', color: 'var(--info)' },
  }
  const c = colors[variant] || colors.default
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: '2px 8px', borderRadius: '99px', fontSize: '0.72rem',
      fontWeight: 600, letterSpacing: '0.02em',
      background: c.bg, color: c.color,
    }}>{children}</span>
  )
}

// ── Spinner ──────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <span style={{
      display: 'inline-block', width: size, height: size,
      border: `2px solid currentColor`, borderTopColor: 'transparent',
      borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0,
    }} />
  )
}

// ── Modal ──────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '16px',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
        width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto',
        boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.2s ease',
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '1.2rem', lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  )
}

// ── Toast ──────────────────────────────────────────────
export function Toast({ message, type = 'success', onClose }) {
  const colors = { success: 'var(--accent)', error: 'var(--danger)', warning: 'var(--warning)' }
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 2000,
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderLeft: `4px solid ${colors[type]}`,
      borderRadius: 'var(--radius)', padding: '12px 16px',
      boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: 12,
      animation: 'slideIn 0.25s ease', minWidth: 260, maxWidth: 360,
    }}>
      <span style={{ flex: 1, fontSize: '0.875rem' }}>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>✕</button>
    </div>
  )
}

// ── useToast hook ──────────────────────────────────────────────
export function useToast() {
  const [toast, setToast] = useState(null)
  const show = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }
  const ToastContainer = () => toast ? <Toast {...toast} onClose={() => setToast(null)} /> : null
  return { show, ToastContainer }
}

// ── Empty State ──────────────────────────────────────────────
export function Empty({ icon, title, description }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-3)' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>{icon}</div>
      <div style={{ fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>{title}</div>
      {description && <div style={{ fontSize: '0.875rem' }}>{description}</div>}
    </div>
  )
}

// ── Status badge helpers ──────────────────────────────────────────────
export function statusBadge(status) {
  const map = {
    TODO: <Badge variant="default">Todo</Badge>,
    IN_PROGRESS: <Badge variant="info">In Progress</Badge>,
    DONE: <Badge variant="success">Done</Badge>,
    OVERDUE: <Badge variant="danger">Overdue</Badge>,
  }
  return map[status] || <Badge>{status}</Badge>
}

export function priorityBadge(p) {
  const map = {
    LOW: <Badge variant="default">Low</Badge>,
    MEDIUM: <Badge variant="warning">Medium</Badge>,
    HIGH: <Badge variant="danger">High</Badge>,
  }
  return map[p] || <Badge>{p}</Badge>
}
