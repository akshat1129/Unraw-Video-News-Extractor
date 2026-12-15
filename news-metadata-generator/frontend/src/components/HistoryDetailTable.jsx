import { exportScenesToPdf } from '../utils/exportPdf'
import { exportScenesToJson } from '../utils/exportJson'


function HistoryDetailTable({ scenes, filename, createdAt }) {
  const handleExportCSV = () => {
    const headers = ['ID', 'Start', 'End', 'Scene Label', 'Type', 'People', 'Topics', 'Usable', 'Reason']
    const rows = scenes.map((s) => [
      s.scene_id,
      s.start,
      s.end,
      `"${s.scene_label}"`,
      s.scene_type,
      `"${s.people_detected?.join('; ') || ''}"`,
      `"${s.topics?.join('; ') || ''}"`,
      s.usable_clip ? 'Usable' : 'Not Usable',
      `"${s.usable_reason || ''}"`,
    ])
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'scene_metadata.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="text-sm text-gray-400">{scenes.length} scenes</h3>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
          >
            Export CSV
          </button>
          <button
            onClick={() => exportScenesToPdf(scenes, filename, 'scene_metadata', createdAt)}
            className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
          >
            Export PDF
          </button>
          <button
            onClick={() => exportScenesToJson(scenes, filename, createdAt)}
            className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
          >
            Export JSON
          </button>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead className="bg-gray-700 text-left">
          <tr>
            <th className="p-3">#</th>
            <th className="p-3">Time</th>
            <th className="p-3">Scene</th>
            <th className="p-3">Type</th>
            <th className="p-3">People</th>
            <th className="p-3">Topics</th>
            <th className="p-3">Usable</th>
          </tr>
        </thead>
        <tbody>
          {scenes.map((scene) => (
            <tr key={scene.scene_id} className="border-t border-gray-700">
              <td className="p-3 font-mono text-gray-500">{scene.scene_id}</td>
              <td className="p-3 font-mono text-blue-400">{scene.start}</td>
              <td className="p-3">{scene.scene_label}</td>
              <td className="p-3 capitalize text-gray-400">{scene.scene_type}</td>
              <td className="p-3 text-gray-300">
                {scene.people_detected?.join(', ') || '—'}
              </td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1">
                  {scene.topics?.map((topic, i) => (
                    <span key={i} className="bg-gray-600 text-xs px-2 py-0.5 rounded-full">
                      {topic}
                    </span>
                  ))}
                </div>
              </td>
              <td className="p-3">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap inline-block ${
                    scene.usable_clip
                      ? 'bg-green-900 text-green-300'
                      : 'bg-red-900 text-red-300'
                  }`}
                  title={scene.usable_reason}
                >
                  {scene.usable_clip ? 'Usable' : 'Not Usable'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default HistoryDetailTable