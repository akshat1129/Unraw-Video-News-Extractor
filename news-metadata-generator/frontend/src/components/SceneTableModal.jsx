import { useState } from 'react'
import { createPortal } from 'react-dom'
import React from 'react'
import { exportScenesToPdf } from '../utils/exportPdf'
import { exportScenesToJson } from '../utils/exportJson'

function SceneTableModal({ scenes, onSceneClick, activeSceneId, onClose, isClosing, filename }) {
  const [detailsSceneId, setDetailsSceneId] = useState(null)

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

  return createPortal(
    <div
      className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-8 text-white ${
        isClosing ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      onClick={onClose}
    >
      <div
        className={`bg-gray-800 rounded-lg max-w-6xl w-full max-h-[85vh] overflow-y-auto ${
          isClosing ? 'animate-pop-in-reverse' : 'animate-pop-out'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700 sticky top-0 bg-gray-800">
          <h2 className="text-lg font-semibold">All Scenes ({scenes.length})</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Export CSV
            </button>
            <button
              onClick={() => exportScenesToPdf(scenes, filename)}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Export PDF
            </button>
            <button
              onClick={() => exportScenesToJson(scenes, filename)}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Export JSON
            </button>
            <button
              onClick={onClose}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Close
            </button>
          </div>
        </div>

        <table className="w-full text-sm table-fixed">
          <thead className="bg-gray-700 text-left">
          <tr>
            <th className="p-3 w-12">#</th>
            <th className="p-3 w-24">Time</th>
            <th className="p-3 w-1/5">Scene</th>
            <th className="p-3 w-24">Type</th>
            <th className="p-3 w-1/5">People</th>
            <th className="p-3 w-1/5">Topics</th>
            <th className="p-3 w-24">Usable</th>
            <th className="p-3 w-20"></th>
          </tr>
          </thead>
          <tbody>
            {scenes.map((scene) => (
              <React.Fragment key={scene.scene_id}>
                <tr
                  onClick={() => onSceneClick(scene.start_seconds, scene.scene_id)}
                  className={`border-t border-gray-700 hover:bg-gray-700 cursor-pointer transition-colors ${
                    activeSceneId === scene.scene_id ? 'bg-blue-900/40' : ''
                  }`}
                >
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
                  <td className="p-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setDetailsSceneId(detailsSceneId === scene.scene_id ? null : scene.scene_id)
                    }}
                    title={detailsSceneId === scene.scene_id ? 'Hide details' : 'View details'}
                    className="text-blue-400 hover:text-blue-300 inline-flex items-center justify-center"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </button>
                  </td>
                </tr>
                {detailsSceneId === scene.scene_id && (
                  <tr className="bg-gray-900/60">
                    <td colSpan={8} className="p-0">
                      <div className="animate-accordion-in overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                              Freeform Description
                            </p>
                            <p className="text-sm text-gray-300 whitespace-pre-wrap">
                              {scene.raw_description || 'Not available for this scene.'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                              Structured JSON
                            </p>
                            <pre className="text-xs text-gray-300 bg-gray-800 rounded-md p-3 overflow-x-auto">
                              {JSON.stringify(scene, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>,
    document.body
  )
}

export default SceneTableModal