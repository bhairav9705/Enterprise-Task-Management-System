import { useEffect, useState } from 'react'
import { taskApi } from '../services/api'
import { Card, Spinner, Empty, Badge, priorityBadge } from '../components/UI'

export default function Completed() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    taskApi.getCompleted().then(r => setTasks(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>Completed Tasks</h1>
        <p style={{ color: 'var(--text-3)', fontSize: '0.875rem', marginTop: 2 }}>{tasks.length} archived tasks</p>
      </div>

      {tasks.length === 0 ? (
        <Card><Empty icon="🎉" title="No completed tasks yet" description="Completed tasks will appear here after a manager marks them as done." /></Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tasks.map(t => (
            <Card key={t.id} style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', textDecoration: 'line-through', color: 'var(--text-2)' }}>{t.title}</span>
                    <Badge variant="success">✓ Done</Badge>
                    {priorityBadge(t.priorityStatus)}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginBottom: 8 }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.75rem', color: 'var(--text-3)', flexWrap: 'wrap' }}>
                    <span>👤 Assigned to {t.assignedToUserName}</span>
                    {!t.selfAssigned && <span>📌 By {t.assignedByUserName}</span>}
                    <span>✅ Approved by {t.approvedByUserName}</span>
                    {t.dueDate && <span>📅 Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                    <span>🏁 Completed {new Date(t.completedAt).toLocaleDateString()}</span>
                    <span>📆 Created {new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
