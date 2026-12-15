import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

function HistoryModal({ onSelectAnalysis, onClose, isClosing }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [confirmingClearAll, setConfirmingClearAll] = useState(false)
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/history`, {
        headers: { 'ngrok-skip-browser-warning': 'true' },
      })
      if (!response.ok) throw new Error('Failed to load history')
      const data = await response.json()
      setHistory(data.history)
    } catch (err) {
      setError('Could not load history. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleDeleteOne = async (id) => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/history/${id}`, {
        method: 'DELETE',
        headers: { 'ngrok-skip-browser-warning': 'true' },
      })
      setHistory((prev) => prev.filter((h) => h.id !== id))
      setSelectedIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setConfirmingDeleteId(null)
    } catch (err) {
      console.error('Failed to delete entry:', err)
    }
  }

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(
        [...selectedIds].map((id) =>
          fetch(`${import.meta.env.VITE_API_URL}/history/${id}`, {
            method: 'DELETE',
            headers: { 'ngrok-skip-browser-warning': 'true' },
          })
        )
      )
      setHistory((prev) => prev.filter((h) => !selectedIds.has(h.id)))
      setSelectedIds(new Set())
    } catch (err) {
      console.error('Failed to delete selected entries:', err)
    }
  }

  const handleClearAll = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/history`, {
        method: 'DELETE',
        headers: { 'ngrok-skip-browser-warning': 'true' },
      })
      setHistory([])
      setSelectedIds(new Set())
      setConfirmingClearAll(false)
    } catch (err) {
      console.error('Failed to clear history:', err)
    }
  }

  return createPortal(
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-8 text-white ${
        isClosing ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      onClick={onClose}
    >
      <div
        className={`bg-gray-800 rounded-lg max-w-3xl w-full max-h-[80vh] overflow-y-auto ${
          isClosing ? 'animate-pop-in-reverse' : 'animate-pop-out'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700 sticky top-0 bg-gray-800">
          <h2 className="text-lg font-semibold">Past Analyses</h2>
          <div className="flex gap-2">
            {selectedIds.size > 0 && (
              <button
                onClick={handleDeleteSelected}
                className="bg-red-900 hover:bg-red-800 text-red-200 text-sm px-3 py-1.5 rounded-md font-medium"
              >
                Delete Selected ({selectedIds.size})
              </button>
            )}
            {history.length > 0 && (
              <button
                onClick={() => setConfirmingClearAll(true)}
                className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
              >
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Close
            </button>
          </div>
        </div>

        {confirmingClearAll && (
          <div className="bg-red-950/50 border-b border-red-900 p-4 flex items-center justify-between">
            <p className="text-sm text-red-200">
              This will permanently delete all {history.length} past analyses. Are you sure?
            </p>
            <div className="flex gap-2 flex-shrink-0 ml-4">
              <button
                onClick={handleClearAll}
                className="bg-red-700 hover:bg-red-600 text-white text-xs px-3 py-1.5 rounded-md font-medium"
              >
                Yes, delete all
              </button>
              <button
                onClick={() => setConfirmingClearAll(false)}
                className="bg-gray-700 hover:bg-gray-600 text-xs px-3 py-1.5 rounded-md font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading && <p className="text-sm text-gray-500 text-center py-8">Loading history...</p>}
        {error && <p className="text-sm text-red-400 text-center py-8">{error}</p>}
        {!loading && !error && history.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-8">
            No past analyses yet. Upload a video to get started.
          </p>
        )}

        {!loading && !error && history.length > 0 && (
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-left">
              <tr>
                <th className="p-3 w-10"></th>
                <th className="p-3">Filename</th>
                <th className="p-3">Date</th>
                <th className="p-3">Scenes</th>
                <th className="p-3"></th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {history.map((entry) => (
                <tr key={entry.id} className="border-t border-gray-700 hover:bg-gray-700 transition-colors">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(entry.id)}
                      onChange={() => toggleSelect(entry.id)}
                      className="accent-blue-600"
                    />
                  </td>
                  <td className="p-3">{entry.filename}</td>
                  <td className="p-3 text-gray-400">{formatDate(entry.created_at)}</td>
                  <td className="p-3 text-gray-400">{entry.scene_count}</td>
                  <td className="p-3">
                    <button
                      onClick={() => onSelectAnalysis(entry.id)}
                      className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                    >
                      View
                    </button>
                  </td>
                  <td className="p-3">
                    {confirmingDeleteId === entry.id ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleDeleteOne(entry.id)}
                          className="text-xs text-red-400 hover:text-red-300 font-medium"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmingDeleteId(null)}
                          className="text-xs text-gray-400 hover:text-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmingDeleteId(entry.id)}
                        className="text-xs text-gray-400 hover:text-red-400 font-medium"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>,
    document.body
  )
}

export default HistoryModal