import { useState, useRef } from 'react'
import UploadPanel from './components/UploadPanel'
import VideoPlayer from './components/VideoPlayer'
import SceneTable from './components/SceneTable'
import FileStatusBar from './components/FileStatusBar'
import ProcessingScreen from './components/ProcessingScreen'
import UploadProgress from './components/UploadProgress'
import HistoryModal from './components/HistoryModal'
import HistoryDetailTable from './components/HistoryDetailTable'

function App() {
  const [scenes, setScenes] = useState([])
  const [videoUrl, setVideoUrl] = useState(null)
  const [filename, setFilename] = useState(null)
  const [activeSceneId, setActiveSceneId] = useState(null)
  const [status, setStatus] = useState('idle') // idle | processing | complete | dashboard
  const [progress, setProgress] = useState(0)
  const [progressMessage, setProgressMessage] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadingFilename, setUploadingFilename] = useState('')
  const videoPlayerRef = useRef(null)
  const uploadPanelRef = useRef(null)
  const [viewingHistoryItem, setViewingHistoryItem] = useState(null) 
  const [showHistory, setShowHistory] = useState(false)
  const [isHistoryClosing, setIsHistoryClosing] = useState(false)

  const handleOpenHistory = () => {
    setIsHistoryClosing(false)
    setShowHistory(true)
  }

  const handleCloseHistory = () => {
    setIsHistoryClosing(true)
    setTimeout(() => {
      setShowHistory(false)
      setIsHistoryClosing(false)
    }, 200)
  }

  const handleCloseHistoryItem = () => {
    setViewingHistoryItem(null)
  }

  const handleSelectHistoryAnalysis = async (analysisId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/history/${analysisId}`, {
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      })
      if (!response.ok) throw new Error('Failed to load analysis')
      const data = await response.json()

      setViewingHistoryItem({ filename: data.filename, scenes: data.scenes, createdAt: data.created_at })
      handleCloseHistory()
    } catch (err) {
      console.error('Failed to load history item:', err)
    }
  }

  const handleUploadStart = (fname) => {
    setStatus('uploading')
    setUploadingFilename(fname)
  }

  const handleUploadProgress = (percent) => {
    setUploadProgress(percent)
    if (percent >= 100) {
      setTimeout(() => setStatus('processing'), 300)
    }
  }

  const handleCancelUpload = () => {
    uploadPanelRef.current?.cancelUpload()
    setStatus('idle')
    setUploadProgress(0)
  }

  const progressQueueRef = useRef([])
  const isProcessingQueueRef = useRef(false)

  const processQueue = () => {
    if (isProcessingQueueRef.current) return
    if (progressQueueRef.current.length === 0) return

    isProcessingQueueRef.current = true
    const event = progressQueueRef.current.shift()

    setProgress(event.progress ?? 0)
    setProgressMessage(event.message ?? '')

    setTimeout(() => {
      isProcessingQueueRef.current = false
      processQueue()
    }, 700) // minimum time each step stays visible
  }

  const handleProgress = (event) => {
    progressQueueRef.current.push(event)
    processQueue()
  }

  const handleAnalysisComplete = async (data, file) => {
    setScenes(data.scenes)
    setVideoUrl(URL.createObjectURL(file))
    setFilename(file.name)
    setProgress(100)

    // Auto-save to history
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ filename: file.name, scenes: data.scenes }),
      })
    } catch (err) {
      console.error('Failed to save to history:', err)
      // Non-fatal — don't block the user's flow if saving fails
    }

    setTimeout(() => setStatus('complete'), 500)
  }

  const handleSceneClick = (startSeconds, sceneId) => {
    videoPlayerRef.current?.seekTo(startSeconds)
    setActiveSceneId(sceneId)
  }

  const handleReset = () => {
    setScenes([])
    setVideoUrl(null)
    setFilename(null)
    setActiveSceneId(null)
    setStatus('idle')
    setProgress(0)
    setProgressMessage('')
    setUploadProgress(0)
  }

  const stepIndex = { idle: 0, uploading: 1, processing: 2, complete: 3, dashboard: 4 }[status]

  if (viewingHistoryItem) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
          <h1
            onClick={handleReset}
            className="text-3xl font-bold text-center mb-8 cursor-pointer hover:text-gray-300 transition-colors"
          >
            UNRAW
          </h1>        
          <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">{viewingHistoryItem.filename}</h2>
              <p className="text-xs text-gray-500">From history — video not available</p>
            </div>
            <button
              onClick={handleCloseHistoryItem}
              className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium"
            >
              Back
            </button>
          </div>
          <HistoryDetailTable
          scenes={viewingHistoryItem.scenes}
          filename={viewingHistoryItem.filename}
          createdAt={viewingHistoryItem.createdAt}
        />
        </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 overflow-hidden">
        <h1
          onClick={() => {
            setViewingHistoryItem(null)
            handleReset()
          }}
          className="text-3xl font-bold text-center mb-8 cursor-pointer hover:text-gray-300 transition-colors"
        >
          UNRAW
        </h1>      
      <button
        onClick={handleOpenHistory}
        className="fixed top-6 right-6 bg-gray-800 hover:bg-gray-700 text-sm px-4 py-2 rounded-md font-medium flex items-center gap-2 z-40"
      >
        History
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 8v4l3 3M3 12a9 9 0 1 0 9-9" />
        </svg>
      </button>

      {showHistory && (
        <HistoryModal
          onSelectAnalysis={handleSelectHistoryAnalysis}
          onClose={handleCloseHistory}
          isClosing={isHistoryClosing}
        />
      )}

      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${stepIndex * 100}%)` }}
        >
          <div className="w-full flex-shrink-0 px-2">
            <UploadPanel
              ref={uploadPanelRef}
              onAnalysisComplete={handleAnalysisComplete}
              onUploadStart={handleUploadStart}
              onProgress={handleProgress}
              onUploadProgress={handleUploadProgress}
            />
          </div>

          <div className="w-full flex-shrink-0 px-2">
            <UploadProgress
              progress={uploadProgress}
              filename={uploadingFilename}
              onCancel={handleCancelUpload}
            />
          </div>

          <div className="w-full flex-shrink-0 px-2">
            <ProcessingScreen
              progress={progress}
              message={progressMessage}
            />
          </div>

          <div className="w-full flex-shrink-0 px-2">
            <div className="max-w-md mx-auto bg-gray-800 rounded-lg p-8 text-center">
              <p className="text-lg font-semibold mb-2">Your footage has been unrawed!</p>
              <p className="text-sm text-gray-400 mb-6">
                {scenes.length} scenes detected and analyzed.
              </p>
              <button
                onClick={() => setStatus('dashboard')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium"
              >
                View the breakdown
              </button>
            </div>
          </div>

          <div className="w-full flex-shrink-0 px-2">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-8 h-full">
                  <VideoPlayer ref={videoPlayerRef} videoUrl={videoUrl} />
                </div>
              </div>

              <div className="lg:col-span-1">
                <FileStatusBar filename={filename} onReset={handleReset} />
                <div className="h-[calc(100vh-220px)] overflow-y-auto">
                  <SceneTable
                    scenes={scenes}
                    onSceneClick={handleSceneClick}
                    activeSceneId={activeSceneId}
                    filename={filename}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App