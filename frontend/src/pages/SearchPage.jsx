import { useState } from 'react'
import { Search, Loader2, FileText, Sparkles } from 'lucide-react'
import { searchApi } from '../api/client'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e?.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    try {
      const { data } = await searchApi(query.trim())
      setResults(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={20} className="text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">AI Semantic Search</h1>
        </div>
        <p className="text-gray-500">Search across documents using natural language — powered by sentence embeddings.</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-10"
            placeholder="e.g. What are the project deadlines? How to reset password?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
        </div>
        <button type="submit" className="btn-primary px-6 flex items-center gap-2" disabled={loading || !query.trim()}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          Search
        </button>
      </form>

      {/* Results */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-4">{error}</div>
      )}

      {results && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-700">
              {results.total} result{results.total !== 1 ? 's' : ''} for{' '}
              <span className="text-blue-600">"{results.query}"</span>
            </h2>
          </div>

          {results.total === 0 ? (
            <div className="card text-center py-12">
              <Search size={32} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-400">No matching documents found.</p>
              <p className="text-gray-400 text-sm mt-1">Try uploading more documents or using different keywords.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.results.map((r, i) => (
                <div key={i} className="card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileText size={15} className="text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">{r.document_name}</p>
                      <p className="text-xs text-gray-400">Document #{r.doc_id}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <div
                          className="h-1.5 rounded-full bg-blue-500"
                          style={{ width: `${Math.round(r.score * 60)}px` }}
                        />
                        <span className="text-xs text-gray-400 font-mono">{(r.score * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">relevance</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-3 font-mono">
                    {r.chunk}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!results && !loading && (
        <div className="card text-center py-16">
          <Sparkles size={40} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-400 font-medium">Ask anything about your documents</p>
          <p className="text-gray-400 text-sm mt-1">The AI will find the most relevant sections using semantic similarity.</p>
        </div>
      )}
    </div>
  )
}
