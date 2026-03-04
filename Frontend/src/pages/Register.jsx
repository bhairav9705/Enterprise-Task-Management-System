import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../services/api'
import { Button, Input, useToast } from '../components/UI'
import { Mail, Lock, User, CheckSquare } from 'lucide-react'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { show, ToastContainer } = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  const handleSubmit = async () => {
    const errs = {}
    if (!form.name) errs.name = 'Name is required'
    if (!form.email) errs.email = 'Email is required'
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const res = await authApi.register(form)
      const token = res.data
      const payload = JSON.parse(atob(token.replace('Bearer ', '').split('.')[1]))
      login(token, { name: form.name, email: form.email, role: 'ROLE_USER' })
      navigate('/dashboard')
    } catch (err) {
      const data = err.response?.data
      if (typeof data === 'object') setErrors(data)
      else show(data || 'Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 16,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--accent)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
          }}>
            <CheckSquare size={24} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em' }}>Create account</h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: 4 }}>Join your team on TaskFlow</p>
        </div>

        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Full name" placeholder="Bhairav"
              value={form.name} onChange={e => set('name', e.target.value)}
              error={errors.name} icon={<User size={14} />} />
            <Input label="Email" type="email" placeholder="you@company.com"
              value={form.email} onChange={e => set('email', e.target.value)}
              error={errors.email} icon={<Mail size={14} />} />
            <Input label="Password" type="password" placeholder="min. 6 characters"
              value={form.password} onChange={e => set('password', e.target.value)}
              error={errors.password} icon={<Lock size={14} />}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            <Button onClick={handleSubmit} loading={loading} size="lg"
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              Create account
            </Button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--text-3)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
      <ToastContainer />
    </div>
  )
}
