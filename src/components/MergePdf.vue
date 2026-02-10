<template>
  <div class="merge-pdf-wrapper">
    <div class="merge-pdf">
      <h2>Merge PDFs</h2>
      <p class="description">
        Combine multiple PDF files into a single document. All processing happens in your browser.
      </p>

      <div class="upload-section">
        <input
          ref="fileInput"
          type="file"
          multiple
          accept="application/pdf"
          @change="handleFileSelect"
          class="file-input"
          id="pdf-input"
        />
        <label for="pdf-input" class="file-label">
          <span class="icon">📚</span>
          <span>Choose PDF Files</span>
        </label>
        <p class="hint">Select multiple PDF files to merge</p>
      </div>

      <div v-if="pdfFiles.length > 0" class="pdfs-preview">
        <h3>Selected PDFs ({{ pdfFiles.length }})</h3>
        <p class="drag-hint">Drag and drop to reorder PDFs</p>
        <TransitionGroup name="list" tag="div" class="pdfs-list">
          <div
            v-for="(pdf, index) in pdfFiles"
            :key="pdf.id"
            class="pdf-item"
            :class="{
              dragging: draggedIndex === index,
              'drag-over': dragOverIndex === index,
              dropped: droppedIndex === index
            }"
            draggable="true"
            @dragstart="handleDragStart(index, $event)"
            @dragend="handleDragEnd"
            @dragover.prevent="handleDragOver(index, $event)"
            @drop="handleDrop(index, $event)"
            @dragenter="handleDragEnter(index)"
            @dragleave="handleDragLeave"
          >
            <div class="drag-handle" title="Drag to reorder">⋮⋮</div>
            <div class="order-number">{{ index + 1 }}</div>
            <div class="pdf-icon">📄</div>
            <div class="pdf-info">
              <h4>{{ pdf.file.name }}</h4>
              <p class="pdf-details">
                {{ pdf.pageCount }} {{ pdf.pageCount === 1 ? 'page' : 'pages' }} •
                {{ formatFileSize(pdf.file.size) }}
              </p>
            </div>
            <button
              @click="removePdf(index)"
              @mousedown.stop
              @dragstart.prevent
              class="remove-btn"
              title="Remove"
            >
              ✕
            </button>
          </div>
        </TransitionGroup>

        <div class="actions">
          <button @click="clearAll" class="btn btn-secondary">Clear All</button>
          <button
            @click="mergePdfs"
            :disabled="isMerging || pdfFiles.length < 2"
            class="btn btn-primary"
          >
            <span v-if="isMerging">Merging...</span>
            <span v-else>Merge {{ pdfFiles.length }} PDFs</span>
          </button>
        </div>

        <div v-if="isMerging" class="progress">
          <div class="progress-bar" :style="{ width: progress + '%' }"></div>
          <p>{{ progress }}% Complete</p>
        </div>
      </div>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <div class="info-section">
        <h4>Tips:</h4>
        <ul>
          <li>Select multiple PDFs at once or add them one by one</li>
          <li>Drag PDFs to reorder them before merging</li>
          <li>The order determines the page order in the final PDF</li>
          <li>All processing happens locally - your files never leave your device</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'

const fileInput = ref(null)
const pdfFiles = ref([])
const isMerging = ref(false)
const progress = ref(0)
const error = ref('')
const draggedIndex = ref(null)
const dragOverIndex = ref(null)
const droppedIndex = ref(null)
let pdfIdCounter = 0

const handleFileSelect = async (event) => {
  const files = Array.from(event.target.files)
  error.value = ''

  for (const file of files) {
    if (file.type === 'application/pdf') {
      try {
        // Load PDF to get page count
        const arrayBuffer = await file.arrayBuffer()
        const pdfDoc = await PDFDocument.load(arrayBuffer)
        const pageCount = pdfDoc.getPageCount()

        pdfFiles.value.push({
          id: ++pdfIdCounter,
          file: file,
          pageCount: pageCount
        })
      } catch (err) {
        console.error('Error loading PDF:', err)
        error.value = `Failed to load ${file.name}. It might be corrupted or password-protected.`
      }
    }
  }

  event.target.value = ''
}

const removePdf = (index) => {
  pdfFiles.value.splice(index, 1)
}

const clearAll = () => {
  pdfFiles.value = []
  progress.value = 0
  error.value = ''
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const handleDragStart = (index, event) => {
  draggedIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
}

const handleDragEnd = () => {
  draggedIndex.value = null
  dragOverIndex.value = null
}

const handleDragOver = (index, event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

const handleDragEnter = (index) => {
  dragOverIndex.value = index
}

const handleDragLeave = () => {
  dragOverIndex.value = null
}

const handleDrop = (dropIndex, event) => {
  event.preventDefault()

  const dragIndex = draggedIndex.value

  if (dragIndex !== null && dragIndex !== dropIndex) {
    const draggedItem = pdfFiles.value[dragIndex]
    const newPdfs = [...pdfFiles.value]

    newPdfs.splice(dragIndex, 1)
    newPdfs.splice(dropIndex, 0, draggedItem)

    pdfFiles.value = newPdfs

    droppedIndex.value = dropIndex
    setTimeout(() => {
      droppedIndex.value = null
    }, 600)
  }

  draggedIndex.value = null
  dragOverIndex.value = null
}

const mergePdfs = async () => {
  if (pdfFiles.value.length < 2) return

  isMerging.value = true
  progress.value = 0
  error.value = ''

  try {
    const mergedPdf = await PDFDocument.create()

    for (let i = 0; i < pdfFiles.value.length; i++) {
      progress.value = Math.round(((i) / pdfFiles.value.length) * 90)

      const arrayBuffer = await pdfFiles.value[i].file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer)

      const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices())
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page)
      })
    }

    progress.value = 95

    const mergedPdfBytes = await mergedPdf.save()
    const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' })
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    saveAs(blob, `merged-pdf-${timestamp}.pdf`)

    progress.value = 100

    setTimeout(() => {
      isMerging.value = false
      clearAll()
    }, 500)
  } catch (err) {
    console.error('Error merging PDFs:', err)
    error.value = 'Failed to merge PDFs. One or more files might be corrupted or password-protected.'
    isMerging.value = false
  }
}
</script>

<style scoped>
.merge-pdf-wrapper {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.merge-pdf {
  max-width: 900px;
  margin: 0 auto;
}

h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 2rem;
}

.description {
  color: #666;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.upload-section {
  text-align: center;
  margin-bottom: 2rem;
}

.file-input {
  display: none;
}

.file-label {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 500;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.file-label:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.file-label .icon {
  font-size: 1.5rem;
}

.hint {
  margin-top: 0.75rem;
  color: #999;
  font-size: 0.9rem;
}

.pdfs-preview {
  margin-top: 2rem;
}

.pdfs-preview h3 {
  margin-bottom: 0.5rem;
  color: #333;
}

.drag-hint {
  margin: 0 0 1rem 0;
  color: #999;
  font-size: 0.9rem;
  font-style: italic;
  animation: slideIn 0.5s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pdfs-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

/* Smooth transition for moving items */
.list-move {
  transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1),
              opacity 0.4s ease;
}

.list-enter-active {
  transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.list-leave-active {
  transition: all 0.3s ease;
  position: absolute;
}

.list-enter-from {
  opacity: 0;
  transform: scale(0.5) rotate(-10deg);
}

.list-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.pdf-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  cursor: grab;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.pdf-item:active {
  cursor: grabbing;
}

.pdf-item:hover {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  transform: translateY(-4px) scale(1.02);
}

.pdf-item.dragging {
  opacity: 0.7;
  transform: scale(1.05) rotate(3deg);
  border-color: #764ba2;
  box-shadow: 0 8px 24px rgba(118, 75, 162, 0.4);
  z-index: 1000;
  transition: none !important;
}

.pdf-item.drag-over {
  border-color: #667eea;
  border-style: dashed;
  background: rgba(102, 126, 234, 0.1);
  transform: scale(1.05);
}

.pdf-item.dropped {
  animation: drop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes drop {
  0% {
    transform: scale(1.3) rotate(0deg);
    opacity: 0.8;
  }
  50% {
    transform: scale(0.9) rotate(-3deg);
  }
  70% {
    transform: scale(1.1) rotate(2deg);
  }
  85% {
    transform: scale(0.95) rotate(-1deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

.drag-handle {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: bold;
  letter-spacing: -2px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;
  pointer-events: none;
}

.pdf-item:hover .drag-handle {
  background: rgba(102, 126, 234, 0.95);
  transform: scale(1.15) rotate(-5deg);
}

.order-number {
  background: rgba(102, 126, 234, 0.9);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  min-width: 32px;
  text-align: center;
}

.pdf-icon {
  font-size: 2.5rem;
}

.pdf-info {
  flex: 1;
}

.pdf-info h4 {
  margin: 0 0 0.25rem 0;
  color: #333;
  font-size: 1.1rem;
  word-break: break-word;
}

.pdf-details {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.remove-btn {
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.2s ease;
  z-index: 10;
  user-select: none;
}

.remove-btn:hover {
  background: rgba(255, 0, 0, 0.8);
  transform: scale(1.1);
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 1rem;
}

.btn {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #f0f0f0;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.progress {
  margin-top: 1rem;
  text-align: center;
}

.progress-bar {
  height: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
  margin-bottom: 0.5rem;
}

.progress p {
  color: #666;
  font-size: 0.9rem;
}

.error {
  margin-top: 1rem;
  padding: 1rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  color: #c33;
}

.info-section {
  margin-top: 3rem;
  padding: 1.5rem;
  background: #f9f9f9;
  border-radius: 12px;
  border-left: 4px solid #667eea;
}

.info-section h4 {
  margin: 0 0 1rem 0;
  color: #333;
}

.info-section ul {
  margin: 0;
  padding-left: 1.5rem;
  color: #666;
  line-height: 1.8;
}

.info-section li {
  margin-bottom: 0.5rem;
}
</style>
