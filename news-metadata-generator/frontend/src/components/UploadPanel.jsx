import { useState, useRef, useImperativeHandle, forwardRef } from 'react'

const UploadPanel = forwardRef(({ onAnalysisComplete, onUploadStart, onProgress, onUploadProgress }, ref) => {
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)
  const xhrRef = useRef(null)

  // Lets App abort an in-flight upload when the user hits Cancel on the upload screen
  useImperativeHandle(ref, () => ({
    cancelUpload: () => {
      xhrRef.current?.abort()
      xhrRef.current = null
    },
  }))

  const validateAndSetFile = (selected) => {
    if (selected && selected.type === 'video/mp4') {
      setFile(selected)
      setError(null)
    } else {
      setError('Please select a valid .mp4 file')
    }
  }

  const handleFileChange = (e) => {
    validateAndSetFile(e.target.files[0])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    validateAndSetFile(e.dataTransfer.files[0])
  }

  const handleUpload = () => {
    if (!file) return

    setError(null)
    onUploadStart?.(file.name)  

    const formData = new FormData()
    formData.append('file', file)

    const xhr = new XMLHttpRequest()
    xhrRef.current = xhr

    xhr.open('POST', `${import.meta.env.VITE_API_URL}/analyze`)
    xhr.setRequestHeader('ngrok-skip-browser-warning', 'true')

    // Real upload progress — this is what XMLHttpRequest gives us that fetch() cannot
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100)
        onUploadProgress?.(percent)
      }
    }

    // Once upload finishes, the server starts streaming SSE progress in the response body.
    // We poll xhr.responseText as it grows, since XHR delivers partial response text
    // progressively for streaming responses when readyState is LOADING (3).
    let lastLength = 0
    let buffer = ''

    xhr.onprogress = () => {
      const newText = xhr.responseText.slice(lastLength)
      lastLength = xhr.responseText.length
      buffer += newText

      const parts = buffer.split('\n\n')
      buffer = parts.pop()

      for (const part of parts) {
        if (!part.startsWith('data: ')) continue
        const jsonStr = part.slice(6).trim()
        if (!jsonStr) continue

        try {
          const event = JSON.parse(jsonStr)

          if (event.step === 'error') {
            setError(event.message || 'Processing failed on the server.')
            return
          }

          if (event.step === 'complete') {
            if (!event.scenes || event.scenes.length === 0) {
              setError('No scenes could be analyzed. The video may be too short or the model failed to process it.')
              return
            }
            onAnalysisComplete({ filename: event.filename, scenes: event.scenes }, file)
          } else {
            onProgress?.(event)
          }
        } catch {
          // Incomplete JSON chunk, wait for more data
        }
      }
    }

    xhr.onerror = () => {
      setError('Cannot reach the backend.')
    }

    xhr.send(formData)
  }

  return (
    <div className="bg-gray-800 p-6 rounded-lg max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4">Upload Footage</h2>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors mb-4 ${
          isDragging
            ? 'border-blue-400 bg-blue-900/20'
            : 'border-gray-600 hover:border-gray-500'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4"
          onChange={handleFileChange}
          className="hidden"
        />

        {file ? (
          <div>
            <p className="text-sm font-medium text-gray-200">{file.name}</p>
            <p className="text-xs text-gray-500 mt-1">
              {(file.size / (1024 * 1024)).toFixed(1)} MB
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-300">
              Drag and drop your footage here
            </p>
            <p className="text-xs text-gray-500 mt-1">or click to browse — .mp4 only</p>
          </div>
        )}
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        onClick={handleUpload}
        disabled={!file}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 rounded-md font-medium"
      >
        Unraw your footage
      </button>
    </div>
  )
})

export default UploadPanel