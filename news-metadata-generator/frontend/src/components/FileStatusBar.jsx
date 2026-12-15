function FileStatusBar({ filename, onReset }) {
  return (
    <div className="bg-gray-800 rounded-lg px-4 py-3 flex items-center justify-between mb-4">
      <span className="text-sm text-gray-300 truncate">
        <span className="text-gray-500">Current footage:</span> {filename}
      </span>
      <button
        onClick={onReset}
        className="bg-gray-700 hover:bg-gray-600 text-sm px-3 py-1.5 rounded-md font-medium whitespace-nowrap ml-4"
      >
        Reset
      </button>
    </div>
  )
}

export default FileStatusBar