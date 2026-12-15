import { useState, useEffect } from 'react'

function HistoryTab({ onSelectAnalysis }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoading(true)
    setError(null)
    try {
      const url = `${import.meta.env.VITE_API_URL}/history`
      console.log('ACTUAL URL BEING FETCHED:', url)
      const response = await fetch(url, {
         headers: {
         'ngrok-skip-browser-warning': 'true'
        }
        })
      console.log('RESPONSE STATUS:', response.status)
      const rawText = await response.clone().text()
      console.log('RAW RESPONSE BODY:', rawText)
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
    return date.toLocaleString(undefined, {
      timeZone : 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  if (loading) {
    return <p className="text-sm text-gray-500 text-center py-8">Loading history...</p>
  }

  if (error) {
    return <p className="text-sm text-red-400 text-center py-8">{error}</p>
  }

  if (history.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No past analyses yet. Upload a video to get started.
      </p>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-700 text-left">
          <tr>
            <th className="p-3">Filename</th>
            <th className="p-3">Date & Time</th>
            <th className="p-3">Scenes</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {history.map((entry) => (
            <tr
              key={entry.id}
              className="border-t border-gray-700 hover:bg-gray-700 transition-colors"
            >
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default HistoryTab