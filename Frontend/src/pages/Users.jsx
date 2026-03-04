import { useEffect, useState } from 'react'
import { userApi, authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Card, Modal, Input, Select, Spinner, Empty, Badge, useToast } from '../components/UI'
import { UserPlus, Pencil, UserX, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Users() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const { show, ToastContainer } = useToast()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' })
  const [editForm, setEditForm] = useState({})

  if (!isAdmin) { navigate('/dashboard'); return null }

  const load = () => userApi.getAll().then(r => setUsers(r.data))

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  const handleCreateAdmin = async () => {
    setSubmitting(true)
    try {
      await authApi.registerAdmin(newAdmin)
      show('Admin created')
      setCreateOpen(false)
      setNewAdmin({ name: '', email: '', password: '' })
      load()
    } catch (e) { show(e.response?.data || 'Failed to create admin', 'error') }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async () => {
    setSubmitting(true)
    try {
      await userApi.update(editUser.id, editForm)
      show('User updated')
      setEditUser(null)
      load()
    } catch (e) { show(e.response?.data || 'Failed to update', 'error') }
    finally { setSubmitting(false) }
  }

  const handleToggle = async (user) => {
    try {
      if (user.active) {
        await userApi.deactivate(user.id)
        show(`${user.name} deactivated`)
      } else {
        await userApi.activate(user.id)
        show(`${user.name} activated`)
      }
      load()
    } catch (e) { show(e.response?.data || 'Action failed', 'error') }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Users</h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: 2 }}>{users.length} members</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} icon={<UserPlus size={15} />}>Add Admin</Button>
      </div>

      {users.length === 0 ? (
        <Card><Empty icon="👥" title="No users found" /></Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {users.map(u => (
            <Card key={u.id} style={{ padding: '14px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Avatar */}
                <div style={{
                  width: 38, height: 38, borderRadius: '50%', background: u.role === 'ROLE_ADMIN' ? 'var(--accent-light)' : 'var(--surface-2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                  fontSize: '0.875rem', color: u.role === 'ROLE_ADMIN' ? 'var(--accent)' : 'var(--text-2)', flexShrink: 0,
                }}>
                  {u.name?.charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name}</span>
                    <Badge variant={u.role === 'ROLE_ADMIN' ? 'success' : 'default'}>
                      {u.role === 'ROLE_ADMIN' ? '⚡ Admin' : '👤 Member'}
                    </Badge>
                    {!u.active && <Badge variant="danger">Inactive</Badge>}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginTop: 2 }}>{u.email}</div>
                </div>

                <div style={{ display: 'flex', gap: 4 }}>
                  <Button variant="ghost" size="sm" icon={<Pencil size={14} />}
                    onClick={() => { setEditUser(u); setEditForm({ name: u.name, email: u.email, password: '' }) }}
                    style={{ padding: '6px 8px' }} title="Edit" />
                  <Button variant="ghost" size="sm"
                    icon={u.active ? <UserX size={14} /> : <UserCheck size={14} />}
                    onClick={() => handleToggle(u)}
                    style={{ padding: '6px 8px', color: u.active ? 'var(--danger)' : 'var(--accent)' }}
                    title={u.active ? 'Deactivate' : 'Activate'} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Admin Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Admin Account">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Full name" value={newAdmin.name} onChange={e => setNewAdmin(f => ({ ...f, name: e.target.value }))} />
          <Input label="Email" type="email" value={newAdmin.email} onChange={e => setNewAdmin(f => ({ ...f, email: e.target.value }))} />
          <Input label="Password" type="password" value={newAdmin.password} onChange={e => setNewAdmin(f => ({ ...f, password: e.target.value }))} />
          <Button onClick={handleCreateAdmin} loading={submitting}>Create Admin</Button>
        </div>
      </Modal>

      {/* Edit User Modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit User">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Name" value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Email" type="email" value={editForm.email || ''} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="New Password (optional)" type="password" placeholder="Leave blank to keep current"
            value={editForm.password || ''} onChange={e => setEditForm(f => ({ ...f, password: e.target.value }))} />
          <Button onClick={handleUpdate} loading={submitting}>Save changes</Button>
        </div>
      </Modal>

      <ToastContainer />
    </div>
  )
}
