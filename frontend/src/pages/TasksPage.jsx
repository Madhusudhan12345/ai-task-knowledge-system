import { useEffect, useState } from 'react'
import { Plus, Loader2, Trash2, X, ChevronDown } from 'lucide-react'
import {
  getTasksApi, createTaskApi, updateTaskApi, deleteTaskApi, getUsersApi,
} from '../api/client'
import { useAuth } from '../context/AuthContext'

const STATUS_OPTIONS = ['', 'pending', 'in_progress', 'completed']
const NEXT_STATUS = { pending: 'in_progress', in_progress: 'completed', completed: 'completed' }
const NEXT_LABEL = { pending: 'Start', in_progress: 'Complete', completed: 'Done' }

export default function TasksPage() {
  const { isAdmin, user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', assigned_to: '' })
  const [submitting, setSubmitting] = useState(false)

  const fetchTasks = async (status = filter) => {
    setLoading(true)
    const params = {}
    if (status) params.status = status
    const { data } = await getTasksApi(params)
    setTasks(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchTasks()
    if (isAdmin) getUsersApi().then((r) => setUsers(r.data))
  }, [])

  const handleFilterChange = (val) => {
    setFilter(val)
    fetchTasks(val)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = { title: form.title, description: form.description }
      if (form.assigned_to) payload.assigned_to = parseInt(form.assigned_to)
      const { data } = await createTaskApi(payload)
      setTasks([data, ...tasks])
      setShowCreate(false)
      setForm({ title: '', description: '', assigned_to: '' })
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create task')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusUpdate = async (task) => {
    const next = NEXT_STATUS[task.status]
    if (next === task.status) return
    try {
      const { data } = await updateTaskApi(task.id, next)
      setTasks(tasks.map((t) => (t.id === task.id ? data : t)))
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return
    await deleteTaskApi(id)
    setTasks(tasks.filter((t) => t.id !== id))
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500 text-sm mt-1">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => handleFilterChange(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === s
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s === '' ? 'All' : s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-blue-600" size={28} />
        </div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400">No tasks found.</p>
          {isAdmin && (
            <button onClick={() => setShowCreate(true)} className="btn-primary mt-4">
              Create first task
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="card flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-medium text-gray-900 truncate">{task.title}</h3>
                  <span className={`badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                </div>
                {task.description && (
                  <p className="text-sm text-gray-500 truncate mb-2">{task.description}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Assigned to: {task.assignee_name || 'Unassigned'}</span>
                  <span>Created by: {task.creator_name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {task.status !== 'completed' && (
                  <button
                    onClick={() => handleStatusUpdate(task)}
                    className="text-xs px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                  >
                    {NEXT_LABEL[task.status]}
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">New Task</h2>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  className="input"
                  placeholder="Task title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="input resize-none"
                  rows={3}
                  placeholder="Optional description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                <select
                  className="input"
                  value={form.assigned_to}
                  onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={submitting}>
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
