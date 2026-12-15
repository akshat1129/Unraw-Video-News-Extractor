import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function exportScenesToPdf(scenes, sourceFilename = 'Untitled', downloadName = 'scene_metadata', metadataGeneratedAt = null) {
  const doc = new jsPDF({ orientation: 'landscape' })

  doc.setFontSize(16)
  doc.text('UNRAW — Scene Metadata Report', 14, 15)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Footage: ${sourceFilename}`, 14, 21)

  const exportedOnText = `Exported on: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`

  if (metadataGeneratedAt) {
    const generatedText = `Metadata generated on: ${new Date(metadataGeneratedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`
    doc.text(generatedText, 14, 26)
    doc.text(exportedOnText, 14, 31)
    doc.text(`Total scenes: ${scenes.length}`, 14, 36)
  } else {
    doc.text(exportedOnText, 14, 26)
    doc.text(`Total scenes: ${scenes.length}`, 14, 31)
  }


  const tableRows = scenes.map((s) => [
    s.scene_id,
    s.start,
    s.end,
    s.scene_label,
    s.scene_type,
    s.people_detected?.join(', ') || '—',
    s.topics?.join(', ') || '—',
    s.usable_clip ? 'Usable' : 'Not Usable',
    s.usable_reason || '',
  ])

  autoTable(doc, {
    startY: metadataGeneratedAt ? 42 : 37,
    head: [['#', 'Start', 'End', 'Scene', 'Type', 'People', 'Topics', 'Usable', 'Reason']],
    body: tableRows,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [55, 65, 81] }, // matches gray-700
    columnStyles: {
      3: { cellWidth: 35 },
      5: { cellWidth: 30 },
      6: { cellWidth: 30 },
      8: { cellWidth: 40 },
    },
  })

  doc.save(`${downloadName}.pdf`)
}