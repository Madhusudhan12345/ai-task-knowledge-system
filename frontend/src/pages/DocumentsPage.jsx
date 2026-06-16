import { useEffect, useState, useRef } from 'react'
import { Upload, Trash2, FileText, Loader2, X, AlertCircle } from 'lucide-react'
import { getDocumentsApi, uploadDocumentApi, deleteDocumentApi } from '../api/client'
import { useAuth } from '../context/AuthContext'

function formatBytes(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DocumentsPage() {
  const { isAdmin } = useAuth()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef()

  useEffect(() => {
    getDocumentsApi()
      .then((r) => setDocs(r.data))
      .finally(() => setLoading(false))
  }, [])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.name.endsWith('.txt') && !file.name.endsWith('.pdf')) {
      setError('Only .txt and .pdf files are supported')
      return
    }
    setUploading(true)
    setError('')
    try {
      const { data } = await uploadDocumentApi(file)
      setDocs([data, ...docs])
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this document? It will be removed from the knowledge base.')) return
    try {
      await deleteDocumentApi(id)
      setDocs(docs.filter((d) => d.id !== id))
    } catch (err) {
      setError(err.response?.data?.detail || 'Delete failed')
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-500 text-sm mt-1">Knowledge base · {docs.length} document{docs.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <div>
            <input type="file" ref={fileRef} accept=".txt,.pdf" onChange={handleUpload} className="hidden" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn-primary flex items-center gap-2"
            >
              {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          <AlertCircle size={16} />
          {error}
          <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      {isAdmin && (
        <div
          className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center mb-6 cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={24} className="mx-auto text-gray-400 mb-2" />
          <p className="text-gray-500 text-sm">Click or drag .txt / .pdf files here</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-blue-600" size={28} />
        </div>
      ) : docs.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400">No documents uploaded yet.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {docs.map((doc) => (
            <div key={doc.id} className="card flex items-center gap-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                <FileText size={18} className="text-purple-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{doc.original_name}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                  <span>{formatBytes(doc.file_size)}</span>
                  <span>·</span>
                  <span>Uploaded by {doc.uploader_name}</span>
                  <span>·</span>
                  <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
