import { useEffect, useState } from 'react'
import { BarChart2, CheckCircle, Clock, Loader2, TrendingUp, Users, FileText, Search } from 'lucide-react'
import { getAnalyticsApi } from '../api/client'

function ProgressBar({ value, total, color }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm text-gray-600 w-16 text-right">{value} ({pct}%)</span>
    </div>
  )
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAnalyticsApi().then((r) => setData(r.data)).finally(() => setLoading(false))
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
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">System-wide overview</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BarChart2, label: 'Total Tasks', value: data?.total_tasks, color: 'bg-blue-500' },
          { icon: Users, label: 'Total Users', value: data?.total_users, color: 'bg-indigo-500' },
          { icon: FileText, label: 'Documents', value: data?.total_documents, color: 'bg-purple-500' },
          { icon: CheckCircle, label: 'Completed', value: data?.completed_tasks, color: 'bg-green-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon size={18} className="text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task breakdown */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5">Task Status Breakdown</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  Completed
                </span>
              </div>
              <ProgressBar value={data?.completed_tasks} total={data?.total_tasks} color="bg-green-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                  In Progress
                </span>
              </div>
              <ProgressBar value={data?.in_progress_tasks} total={data?.total_tasks} color="bg-blue-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" />
                  Pending
                </span>
              </div>
              <ProgressBar value={data?.pending_tasks} total={data?.total_tasks} color="bg-yellow-500" />
            </div>
          </div>

          {data?.total_tasks === 0 && (
            <p className="text-center text-gray-400 text-sm mt-4">No tasks yet</p>
          )}
        </div>

        {/* Top searches */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-5">Top Search Queries</h2>
          {data?.top_searches?.length === 0 ? (
            <div className="text-center py-6">
              <Search size={28} className="mx-auto text-gray-200 mb-2" />
              <p className="text-gray-400 text-sm">No searches recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data?.top_searches?.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-blue-50 text-blue-600 text-xs font-bold rounded flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{s.query}</p>
                    <div className="mt-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 bg-blue-400 rounded-full"
                        style={{ width: `${Math.min(100, (s.count / (data.top_searches[0]?.count || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{s.count}x</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
