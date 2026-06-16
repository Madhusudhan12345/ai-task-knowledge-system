import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckSquare, FileText, Search, TrendingUp, Clock, CheckCircle, Loader2 } from 'lucide-react'
import { getAnalyticsApi, getTasksApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

function StatCard({ icon: Icon, label, value, color, to }) {
  const content = (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [recentTasks, setRecentTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getAnalyticsApi(), getTasksApi()])
      .then(([a, t]) => {
        setAnalytics(a.data)
        setRecentTasks(t.data.slice(0, 5))
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening in your workspace.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={CheckSquare} label="Total Tasks" value={analytics?.total_tasks} color="bg-blue-500" to="/tasks" />
        <StatCard icon={CheckCircle} label="Completed" value={analytics?.completed_tasks} color="bg-green-500" to="/tasks?status=completed" />
        <StatCard icon={Clock} label="Pending" value={analytics?.pending_tasks} color="bg-yellow-500" to="/tasks?status=pending" />
        <StatCard icon={FileText} label="Documents" value={analytics?.total_documents} color="bg-purple-500" to="/documents" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Tasks</h2>
            <Link to="/tasks" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          {recentTasks.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No tasks yet</p>
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                    <p className="text-xs text-gray-400">{task.assignee_name || 'Unassigned'}</p>
                  </div>
                  <span className={`badge-${task.status} ml-3`}>{task.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Searches */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Top Searches</h2>
            <Link to="/search" className="text-sm text-blue-600 hover:underline">Search</Link>
          </div>
          {analytics?.top_searches?.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No searches yet</p>
          ) : (
            <div className="space-y-3">
              {analytics?.top_searches?.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <p className="flex-1 text-sm text-gray-700 truncate">{s.query}</p>
                  <span className="text-xs text-gray-400">{s.count}x</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
