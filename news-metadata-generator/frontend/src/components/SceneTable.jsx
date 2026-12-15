import { useState } from 'react'
import SceneTableModal from './SceneTableModal'

function SceneTable({ scenes, onSceneClick, activeSceneId, filename }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const handleClose = () => {
    setIsClosing(true)
    // Wait for the closing animation to finish before actually unmounting
    setTimeout(() => {
      setIsExpanded(false)
      setIsClosing(false)
    }, 200) // matches the 0.2s animation duration
  }

  const handleExpand = () => {
  setIsClosing(false)
  setIsExpanded(true)
}

  if (!scenes || scenes.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 text-center text-gray-500">
        No scenes yet. Upload a video to get started.
      </div>
    )
  }

  return (
    <>
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between p-3 border-b border-gray-700">
          <span className="text-sm text-gray-400">{scenes.length} scenes detected</span>
          <button
            onClick={handleExpand}
            className="flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 font-medium"
          >
            Expand
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
          </button>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-gray-700 text-left">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Scene</th>
              <th className="p-3">Usable</th>
            </tr>
          </thead>
          <tbody>
            {scenes.map((scene) => (
              <tr
                key={scene.scene_id}
                onClick={() => onSceneClick(scene.start_seconds, scene.scene_id)}
                className={`border-t border-gray-700 hover:bg-gray-700 cursor-pointer transition-colors ${
                  activeSceneId === scene.scene_id ? 'bg-blue-900/40' : ''
                }`}
              >
                <td className="p-3 font-mono text-blue-400">{scene.start}</td>
                <td className="p-3">{scene.scene_label}</td>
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

      {isExpanded && (
        <SceneTableModal
          scenes={scenes}
          onSceneClick={onSceneClick}
          activeSceneId={activeSceneId}
          onClose={handleClose}
          isClosing={isClosing}
          filename={filename}
        />
      )}
    </>
  )
}

export default SceneTable