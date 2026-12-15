export function exportScenesToJson(scenes, filename = 'Untitled', createdAt = null) {
  const exportData = {
    footage: filename,
    metadata_generated_on: createdAt || null,
    exported_on: new Date().toISOString(),
    scene_count: scenes.length,
    scenes: scenes,
  }

  const jsonContent = JSON.stringify(exportData, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'scene_metadata.json'
  a.click()
  URL.revokeObjectURL(url)
}