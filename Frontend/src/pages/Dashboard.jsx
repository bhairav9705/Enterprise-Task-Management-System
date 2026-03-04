import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { taskApi } from '../services/api'
import { Card, Spinner, statusBadge, priorityBadge } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import { CheckSquare, Clock, AlertTriangle, CheckCheck, ListTodo, TrendingUp } from 'lucide-react'

function StatCard({ icon, label, value, color, bg }) {
  return (
    <Card style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1, color }}>{value}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 3 }}>{label}</div>
      </div>
    </Card>
  )
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([taskApi.getDashboard(), taskApi.getAll()])
      .then(([s, t]) => { setStats(s.data); setTasks(t.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <Spinner size={32} />
    </div>
  )

  const recent = tasks.slice(0, 5)

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-3)', marginTop: 4, fontSize: '0.875rem' }}>
          Here's what's happening with your tasks today.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={<ListTodo size={20} color="var(--info)" />} label="Total Tasks" value={stats?.totalTasks ?? 0} color="var(--text)" bg="var(--info-light)" />
        <StatCard icon={<Clock size={20} color="var(--text-2)" />} label="To Do" value={stats?.todo ?? 0} color="var(--text)" bg="var(--surface-2)" />
        <StatCard icon={<TrendingUp size={20} color="var(--info)" />} label="In Progress" value={stats?.inProgress ?? 0} color="var(--info)" bg="var(--info-light)" />
        <StatCard icon={<AlertTriangle size={20} color="var(--danger)" />} label="Overdue" value={stats?.overdue ?? 0} color="var(--danger)" bg="var(--danger-light)" />
        <StatCard icon={<CheckCheck size={20} color="var(--accent)" />} label="Completed" value={stats?.completed ?? 0} color="var(--accent)" bg="var(--accent-light)" />
      </div>

      {/* Recent Tasks */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Recent Tasks</h2>
          <button onClick={() => navigate('/tasks')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 500,
          }}>View all →</button>
        </div>

        {recent.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-3)', fontSize: '0.875rem' }}>
            No tasks yet. <button onClick={() => navigate('/tasks')} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }}>Create one</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {recent.map(t => (
              <div key={t.id} onClick={() => navigate('/tasks')} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 8px',
                borderRadius: 'var(--radius)', cursor: 'pointer', transition: 'background var(--transition)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <CheckSquare size={15} color={t.taskStatus === 'DONE' ? 'var(--accent)' : 'var(--border-strong)'} />
                <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{t.title}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{t.assignedToUserName}</span>
                {priorityBadge(t.priorityStatus)}
                {statusBadge(t.taskStatus)}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
