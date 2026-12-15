import { useRef, useImperativeHandle, forwardRef } from 'react'

const VideoPlayer = forwardRef(({ videoUrl }, ref) => {
  const videoRef = useRef(null)

  useImperativeHandle(ref, () => ({
    seekTo: (seconds) => {
      if (videoRef.current) {
        videoRef.current.currentTime = seconds
        videoRef.current.play()
      }
    }
  }))

  if (!videoUrl) {
    return (
      <div className="bg-gray-800 rounded-lg flex items-center justify-center h-64 text-gray-500">
        No video uploaded yet
      </div>
    )
  }

  return (
  <div className="bg-black rounded-lg flex items-center justify-center h-full overflow-hidden">
    <video
      ref={videoRef}
      src={videoUrl}
      controls
      className="max-w-full max-h-full w-auto h-auto rounded-lg"
    />
  </div>
 )
})

export default VideoPlayer