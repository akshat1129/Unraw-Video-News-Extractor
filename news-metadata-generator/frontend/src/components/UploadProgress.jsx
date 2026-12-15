function UploadProgress({ progress, filename, onCancel }) {
  return (
    <div className="max-w-md mx-auto bg-gray-800 rounded-lg p-8 text-center">
      <p className="text-lg font-semibold mb-1">Uploading footage...</p>
      <p className="text-xs text-gray-500 mb-6 truncate">{filename}</p>

      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="bg-blue-600 h-full transition-all duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-2">{progress}%</p>

      <button
        onClick={onCancel}
        className="mt-6 text-sm text-gray-400 hover:text-gray-200 underline"
      >
        Cancel/Reset
      </button>
    </div>
  )
}

export default UploadProgress