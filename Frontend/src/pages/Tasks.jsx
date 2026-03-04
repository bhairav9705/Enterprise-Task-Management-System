import { useEffect, useState } from 'react'
import { taskApi, userApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  Button, Card, Modal, Input, Select, Badge,
  Spinner, Empty, useToast, statusBadge, priorityBadge
} from '../components/UI'
import { Plus, Trash2, Pencil, History, ChevronDown } from 'lucide-react'

const STATUSES = ['TODO', 'IN_PROGRESS']
const ADMIN_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH']

function TaskForm({ initial, users, isAdmin, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    title: '', description: '', taskStatus: 'TODO',
    priorityStatus: 'MEDIUM', dueDate: '', assignedToUserId: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const statuses = isAdmin ? ADMIN_STATUSES : STATUSES

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Title" placeholder="Task title" value={form.title} onChange={e => set('title', e.target.value)} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-2)' }}>Description</label>
        <textarea value={form.description} onChange={e => set('description', e.target.value)}
          placeholder="Task description..."
          style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', resize: 'vertical', minHeight: 80, fontFamily: 'var(--font)', color: 'var(--text)', outline: 'none' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Select label="Status" value={form.taskStatus} onChange={e => set('taskStatus', e.target.value)}>
          {statuses.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Select label="Priority" value={form.priorityStatus} onChange={e => set('priorityStatus', e.target.value)}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
      <Input label="Due Date (optional)" type="datetime-local"
        value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
      {isAdmin && (
        <Select label="Assign To (Admin only)" value={form.assignedToUserId} onChange={e => set('assignedToUserId', e.target.value)}>
          <option value="">Assign to myself</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
        </Select>
      )}
      <Button onClick={() => onSubmit(form)} loading={loading} style={{ marginTop: 4 }}>
        {initial ? 'Save changes' : 'Create task'}
      </Button>
    </div>
  )
}

function HistoryModal({ taskId, onClose }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    taskApi.getHistory(taskId).then(r => setHistory(r.data)).finally(() => setLoading(false))
  }, [taskId])

  return (
    <Modal open onClose={onClose} title="Task History" width={440}>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}><Spinner /></div> :
        history.length === 0 ? <Empty icon="📋" title="No history yet" /> :
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {history.map(h => (
            <div key={h.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 6, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                  {h.oldStatus ? `${h.oldStatus} → ${h.newStatus}` : `Created as ${h.newStatus}`}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>
                  by {h.changedByUserName} · {new Date(h.changedAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      }
    </Modal>
  )
}

export default function Tasks() {
  const { isAdmin } = useAuth()
  const { show, ToastContainer } = useToast()
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [historyId, setHistoryId] = useState(null)
  const [filter, setFilter] = useState('ALL')

  const load = () => taskApi.getAll().then(r => setTasks(r.data))

  useEffect(() => {
    Promise.all([taskApi.getAll(), isAdmin ? userApi.getAll() : Promise.resolve({ data: [] })])
      .then(([t, u]) => { setTasks(t.data); setUsers(u.data) })
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (form) => {
    setSubmitting(true)
    try {
      const payload = {
        title: form.title, description: form.description,
        taskStatus: form.taskStatus, priorityStatus: form.priorityStatus,
        ...(form.dueDate ? { dueDate: form.dueDate } : {}),
        ...(isAdmin && form.assignedToUserId ? { assignedToUserId: Number(form.assignedToUserId) } : {}),
      }
      await taskApi.create(payload)
      show('Task created')
      setCreateOpen(false)
      load()
    } catch (e) {
      show(e.response?.data || 'Failed to create task', 'error')
    } finally { setSubmitting(false) }
  }

  const handleUpdate = async (form) => {
    setSubmitting(true)
    try {
      await taskApi.update(editTask.id, {
        title: form.title, description: form.description,
        taskStatus: form.taskStatus, priorityStatus: form.priorityStatus,
        ...(form.dueDate ? { dueDate: form.dueDate } : {}),
      })
      show('Task updated')
      setEditTask(null)
      load()
    } catch (e) {
      show(e.response?.data || 'Failed to update task', 'error')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return
    try {
      await taskApi.delete(id)
      show('Task deleted')
      load()
    } catch (e) { show(e.response?.data || 'Failed to delete task', 'error') }
  }

  const filtered = filter === 'ALL' ? tasks : tasks.filter(t => t.taskStatus === filter)

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Tasks</h1>
          <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: 2 }}>{tasks.length} total</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} icon={<Plus size={15} />}>New task</Button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 4, width: 'fit-content' }}>
        {['ALL', 'TODO', 'IN_PROGRESS', 'OVERDUE', 'DONE'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 14px', borderRadius: 7, border: 'none', fontSize: '0.8rem', fontWeight: 500,
            background: filter === s ? 'var(--accent)' : 'transparent',
            color: filter === s ? '#fff' : 'var(--text-2)', cursor: 'pointer',
            transition: 'all var(--transition)',
          }}>{s.replace('_', ' ')}</button>
        ))}
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <Card><Empty icon="✅" title="No tasks here" description="Create your first task to get started." /></Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(t => (
            <Card key={t.id} hover style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</span>
                    {statusBadge(t.taskStatus)}
                    {priorityBadge(t.priorityStatus)}
                    {t.overdue && <Badge variant="danger">⏰ Overdue</Badge>}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 8 }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.75rem', color: 'var(--text-3)', flexWrap: 'wrap' }}>
                    <span>👤 {t.assignedToUserName}</span>
                    {!t.selfAssigned && <span>📌 Assigned by {t.assignedByUserName}</span>}
                    {t.selfAssigned && <span>🙋 Self-assigned</span>}
                    {t.dueDate && <span>📅 Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                    <span>Created {new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <Button variant="ghost" size="sm" onClick={() => setHistoryId(t.id)} icon={<History size={14} />} style={{ padding: '6px 8px' }} title="History" />
                  <Button variant="ghost" size="sm" onClick={() => setEditTask(t)} icon={<Pencil size={14} />} style={{ padding: '6px 8px' }} title="Edit" />
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)} icon={<Trash2 size={14} />} style={{ padding: '6px 8px', color: 'var(--danger)' }} title="Delete" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Task">
        <TaskForm users={users} isAdmin={isAdmin} onSubmit={handleCreate} loading={submitting} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editTask} onClose={() => setEditTask(null)} title="Edit Task">
        {editTask && (
          <TaskForm
            initial={{ ...editTask, dueDate: editTask.dueDate ? editTask.dueDate.slice(0, 16) : '' }}
            users={users} isAdmin={isAdmin} onSubmit={handleUpdate} loading={submitting}
          />
        )}
      </Modal>

      {/* History Modal */}
      {historyId && <HistoryModal taskId={historyId} onClose={() => setHistoryId(null)} />}

      <ToastContainer />
    </div>
  )
}
