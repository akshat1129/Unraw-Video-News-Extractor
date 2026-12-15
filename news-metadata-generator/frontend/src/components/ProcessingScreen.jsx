function ProcessingScreen({ progress, message }) {
  return (
    <div className="max-w-md mx-auto bg-gray-800 rounded-lg p-8 text-center">
      <p className="text-lg font-semibold mb-2">{message || 'Processing...'}</p>
      <p className="text-xs text-gray-500 mb-6">This can take a few minutes — grab a coffee ☕</p>
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="bg-blue-600 h-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-2">{progress}%</p>
    </div>
  )
}

export default ProcessingScreen