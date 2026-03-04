import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authApi, userApi } from '../services/api'
import { Button, Input, useToast } from '../components/UI'
import { Mail, Lock, CheckSquare } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { show, ToastContainer } = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  const handleSubmit = async () => {
    const errs = {}
    if (!form.email) errs.email = 'Email is required'
    if (!form.password) errs.password = 'Password is required'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const res = await authApi.login(form)
      const token = res.data
      // decode user info from token payload
      const payload = JSON.parse(atob(token.replace('Bearer ', '').split('.')[1]))
      // fetch user details by email from users list
      const usersRes = await fetch('/api/users/get', {
        headers: { Authorization: `Bearer ${token.startsWith('Bearer ') ? token.slice(7) : token}` }
      })
      const users = await usersRes.json()
      const userData = users.find(u => u.email === payload.sub)
      login(token, userData || { email: payload.sub })
      navigate('/dashboard')
    } catch (err) {
      show(err.response?.data || 'Invalid credentials', 'error')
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
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'var(--accent)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
          }}>
            <CheckSquare size={24} color="#fff" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.03em' }}>TaskFlow</h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: 4 }}>Sign in to your workspace</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Email" type="email" placeholder="you@company.com"
              value={form.email} onChange={e => set('email', e.target.value)}
              error={errors.email} icon={<Mail size={14} />}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            <Input label="Password" type="password" placeholder="••••••••"
              value={form.password} onChange={e => set('password', e.target.value)}
              error={errors.password} icon={<Lock size={14} />}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            <Button onClick={handleSubmit} loading={loading} size="lg" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              Sign in
            </Button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.875rem', color: 'var(--text-3)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 500 }}>Register</Link>
        </p>
      </div>
      <ToastContainer />
    </div>
  )
}
