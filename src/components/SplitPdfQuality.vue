<template>
  <div class="split-pdf-wrapper">
    <div class="split-pdf">
      <h2>Split PDF</h2>
      <p class="description">
        Extract specific pages from a PDF with optional compression.
      </p>

      <div class="upload-section">
        <input
          ref="fileInput"
          type="file"
          accept="application/pdf"
          @change="handleFileSelect"
          class="file-input"
          id="pdf-input"
        />
        <label for="pdf-input" class="file-label">
          <span class="icon">✂️</span>
          <span>Choose PDF File</span>
        </label>
        <p class="hint">Upload a PDF file to split</p>
      </div>

      <div v-if="pdfFile" class="pdf-info-section">
        <div class="file-card">
          <div class="file-icon">📄</div>
          <div class="file-details">
            <h3>{{ pdfFile.name }}</h3>
            <p class="file-size">
              {{ totalPages }} {{ totalPages === 1 ? 'page' : 'pages' }} •
              {{ formatFileSize(pdfFile.size) }}
            </p>
          </div>
          <button
            v-if="!isSplitting"
            @click="clearFile"
            class="remove-btn"
            title="Remove"
          >
            ✕
          </button>
        </div>

        <div class="page-selection-section">
          <h4>Select Pages to Extract</h4>
          <p class="instruction">
            Enter page numbers and ranges separated by commas
          </p>

          <div class="input-group">
            <input
              v-model="pageSelection"
              type="text"
              placeholder="e.g., 1, 3, 5-7, 10"
              class="page-input"
            />
            <button
              v-if="pageSelection"
              @click="clearSelection"
              class="clear-input-btn"
              title="Clear"
            >
              ✕
            </button>
          </div>

          <div class="examples">
            <p><strong>Examples:</strong></p>
            <div class="example-chips">
              <button @click="setExample('1')" class="example-chip">1</button>
              <button @click="setExample('1-5')" class="example-chip">1-5</button>
              <button @click="setExample('1, 3, 5')" class="example-chip">1, 3, 5</button>
              <button @click="setExample('1-3, 7, 9-12')" class="example-chip">1-3, 7, 9-12</button>
            </div>
          </div>

          <div v-if="parsedPages.length > 0" class="preview">
            <h5>Selected Pages ({{ parsedPages.length }}):</h5>
            <p class="page-list">{{ parsedPages.join(', ') }}</p>
          </div>

          <div v-if="validationError" class="validation-error">
            {{ validationError }}
          </div>
        </div>

        <div class="options-section">
          <h4>Output Options</h4>

          <div class="option-group">
            <label class="radio-label">
              <input type="radio" v-model="outputMode" value="single" />
              <div class="radio-content">
                <span class="radio-title">Single PDF</span>
                <span class="radio-desc">All pages in one file</span>
              </div>
            </label>
            <label class="radio-label">
              <input type="radio" v-model="outputMode" value="separate" />
              <div class="radio-content">
                <span class="radio-title">Separate PDFs (ZIP)</span>
                <span class="radio-desc">One file per page, packaged as ZIP</span>
              </div>
            </label>
          </div>

          <div class="compress-option">
            <label class="checkbox-label">
              <input type="checkbox" v-model="autoCompress" />
              <span>Compress to images (smaller size, loses vector quality)</span>
            </label>
            <p v-if="!autoCompress" class="info-text">
              ℹ️ Vector quality preserved - PDF optimized without image conversion
            </p>
            <p v-else class="warning-text">
              ⚠️ Converts to high-quality images (85% JPEG) - reduces size significantly
            </p>
          </div>
        </div>

        <div class="actions">
          <button
            @click="splitPdf"
            :disabled="isSplitting || parsedPages.length === 0 || !!validationError"
            class="btn btn-primary"
          >
            <span v-if="isSplitting">
              {{ outputMode === 'separate' ? 'Creating ZIP...' : 'Splitting...' }}
            </span>
            <span v-else-if="parsedPages.length > 0">
              {{ outputMode === 'separate'
                ? `Extract as ZIP (${parsedPages.length} ${parsedPages.length === 1 ? 'PDF' : 'PDFs'})`
                : `Extract ${parsedPages.length} ${parsedPages.length === 1 ? 'Page' : 'Pages'}`
              }}
            </span>
            <span v-else>Enter Page Numbers</span>
          </button>
        </div>

        <div v-if="isSplitting" class="progress">
          <div class="progress-bar" :style="{ width: progress + '%' }"></div>
          <p>{{ progress }}% Complete</p>
        </div>
      </div>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <div class="info-section">
        <h4>How to use:</h4>
        <ul>
          <li><strong>Single page:</strong> 1 or 5 or 10</li>
          <li><strong>Range:</strong> 1-5 (pages 1 through 5)</li>
          <li><strong>Multiple pages:</strong> 1, 3, 5, 7</li>
          <li><strong>Combined:</strong> 1-3, 7, 9-12, 20</li>
          <li><strong>Output modes:</strong>
            <ul>
              <li>Single PDF - All pages in one file</li>
              <li>Separate PDFs (ZIP) - One PDF per page, packaged in a ZIP file for easy download</li>
            </ul>
          </li>
          <li><strong>Compression:</strong> Renders pages as high-quality images to reduce file size significantly (e.g., 250MB → 2MB)</li>
          <li>All processing happens locally - your files never leave your device</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'
import JSZip from 'jszip'
import * as pdfjsLib from 'pdfjs-dist'

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

const fileInput = ref(null)
const pdfFile = ref(null)
const pdfDocument = ref(null)
const totalPages = ref(0)
const pageSelection = ref('')
const parsedPages = ref([])
const validationError = ref('')
const isSplitting = ref(false)
const progress = ref(0)
const error = ref('')
const autoCompress = ref(false) // Default to NO compression to preserve vector quality
const outputMode = ref('single')

const handleFileSelect = async (event) => {
  const file = event.target.files[0]
  if (file && file.type === 'application/pdf') {
    try {
      pdfFile.value = file
      error.value = ''

      // Load PDF to get page count
      const arrayBuffer = await file.arrayBuffer()
      pdfDocument.value = await PDFDocument.load(arrayBuffer)
      totalPages.value = pdfDocument.value.getPageCount()

      // Reset selection
      pageSelection.value = ''
      parsedPages.value = []
      validationError.value = ''
    } catch (err) {
      console.error('Error loading PDF:', err)
      error.value = 'Failed to load PDF. It might be corrupted or password-protected.'
      clearFile()
    }
  } else {
    error.value = 'Please select a valid PDF file'
  }
  event.target.value = ''
}

const clearFile = () => {
  pdfFile.value = null
  pdfDocument.value = null
  totalPages.value = 0
  pageSelection.value = ''
  parsedPages.value = []
  validationError.value = ''
  error.value = ''
}

const clearSelection = () => {
  pageSelection.value = ''
  parsedPages.value = []
  validationError.value = ''
}

const setExample = (example) => {
  pageSelection.value = example
  validatePageSelection()
}

const parsePageSelection = (input) => {
  const pages = new Set()
  const parts = input.split(',').map(p => p.trim())

  for (const part of parts) {
    if (part === '') continue

    if (part.includes('-')) {
      // Range like "1-5"
      const [start, end] = part.split('-').map(n => parseInt(n.trim()))

      if (isNaN(start) || isNaN(end)) {
        throw new Error(`Invalid range: ${part}`)
      }
      if (start > end) {
        throw new Error(`Invalid range ${part}: start must be less than or equal to end`)
      }
      if (start < 1 || end > totalPages.value) {
        throw new Error(`Range ${part} is out of bounds (1-${totalPages.value})`)
      }

      for (let i = start; i <= end; i++) {
        pages.add(i)
      }
    } else {
      // Single page like "3"
      const page = parseInt(part)

      if (isNaN(page)) {
        throw new Error(`Invalid page number: ${part}`)
      }
      if (page < 1 || page > totalPages.value) {
        throw new Error(`Page ${page} is out of bounds (1-${totalPages.value})`)
      }

      pages.add(page)
    }
  }

  return Array.from(pages).sort((a, b) => a - b)
}

const validatePageSelection = () => {
  if (!pageSelection.value.trim()) {
    parsedPages.value = []
    validationError.value = ''
    return
  }

  try {
    const pages = parsePageSelection(pageSelection.value)
    parsedPages.value = pages
    validationError.value = ''
  } catch (err) {
    parsedPages.value = []
    validationError.value = err.message
  }
}

watch(pageSelection, () => {
  validatePageSelection()
}, { immediate: true })

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const optimizePdfBytes = async (pdfBytes) => {
  try {
    // Load and re-save with aggressive optimization
    const pdfDoc = await PDFDocument.load(pdfBytes)

    // Save with maximum optimization
    return await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
      updateFieldAppearances: false
    })
  } catch (err) {
    console.error('Optimization error:', err)
    return pdfBytes
  }
}

const compressPdfBytes = async (pdfBytes) => {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: pdfBytes })
    const pdf = await loadingTask.promise
    const numPages = pdf.numPages
    const compressedPdf = await PDFDocument.create()

    // High quality settings - better than original
    const scale = 2.0 // Higher resolution
    const jpegQuality = 0.85 // Higher quality

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum)
      const viewport = page.getViewport({ scale })

      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.width = viewport.width
      canvas.height = viewport.height

      // Render with best quality
      await page.render({
        canvasContext: context,
        viewport: viewport,
        intent: 'print'
      }).promise

      const imageDataUrl = canvas.toDataURL('image/jpeg', jpegQuality)
      const pdfPage = compressedPdf.addPage([viewport.width, viewport.height])
      const jpegImage = await compressedPdf.embedJpg(imageDataUrl)

      pdfPage.drawImage(jpegImage, {
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height
      })

      canvas.width = 0
      canvas.height = 0
    }

    return await compressedPdf.save({
      useObjectStreams: true,
      addDefaultPage: false
    })
  } catch (err) {
    console.error('Compression error:', err)
    return pdfBytes
  }
}

const splitPdf = async () => {
  if (!pdfDocument.value || parsedPages.value.length === 0) return

  isSplitting.value = true
  progress.value = 0
  error.value = ''

  try {
    const originalName = pdfFile.value.name.replace('.pdf', '')
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')

    if (outputMode.value === 'single') {
      // Single PDF with all selected pages
      const newPdf = await PDFDocument.create()

      for (let i = 0; i < parsedPages.value.length; i++) {
        const pageNumber = parsedPages.value[i]

        // Copy page (pdf-lib uses 0-based indexing internally)
        const [copiedPage] = await newPdf.copyPages(pdfDocument.value, [pageNumber - 1])
        newPdf.addPage(copiedPage)

        progress.value = Math.round(((i + 1) / parsedPages.value.length) * (autoCompress.value ? 50 : 90))
      }

      // Save with optimization first
      let pdfBytes = await newPdf.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 50
      })

      // Optimize or compress based on setting
      if (autoCompress.value) {
        progress.value = 60
        pdfBytes = await compressPdfBytes(pdfBytes)
        progress.value = 95
      } else {
        // Just optimize without compression (preserves vectors)
        progress.value = 60
        pdfBytes = await optimizePdfBytes(pdfBytes)
        progress.value = 95
      }

      const blob = new Blob([pdfBytes], { type: 'application/pdf' })
      saveAs(blob, `${originalName}-pages-${timestamp}.pdf`)

      progress.value = 100
    } else {
      // Separate PDFs - create ZIP file
      const totalPages = parsedPages.value.length
      const zip = new JSZip()

      for (let i = 0; i < totalPages; i++) {
        const pageNumber = parsedPages.value[i]
        const newPdf = await PDFDocument.create()

        // Copy single page
        const [copiedPage] = await newPdf.copyPages(pdfDocument.value, [pageNumber - 1])
        newPdf.addPage(copiedPage)

        // Save with optimization
        let pdfBytes = await newPdf.save({
          useObjectStreams: true,
          addDefaultPage: false,
          objectsPerTick: 50
        })

        // Optimize or compress based on setting
        if (autoCompress.value) {
          pdfBytes = await compressPdfBytes(pdfBytes)
        } else {
          pdfBytes = await optimizePdfBytes(pdfBytes)
        }

        // Add PDF to ZIP
        zip.file(`${originalName}-page-${pageNumber}.pdf`, pdfBytes)

        progress.value = Math.round(((i + 1) / totalPages) * 90)
      }

      // Generate ZIP file
      progress.value = 95
      const zipBlob = await zip.generateAsync({ type: 'blob' })
      saveAs(zipBlob, `${originalName}-pages-${timestamp}.zip`)

      progress.value = 100
    }

    setTimeout(() => {
      isSplitting.value = false
      clearFile()
    }, 500)
  } catch (err) {
    console.error('Error splitting PDF:', err)
    error.value = 'Failed to split PDF. Please try again.'
    isSplitting.value = false
  }
}
</script>

<style scoped>
.split-pdf-wrapper {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.split-pdf {
  max-width: 700px;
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

.pdf-info-section {
  margin-top: 2rem;
}

.file-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f9f9f9;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  margin-bottom: 2rem;
  position: relative;
}

.file-icon {
  font-size: 3rem;
}

.file-details {
  flex: 1;
}

.file-details h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.1rem;
  word-break: break-word;
}

.file-size {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.remove-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s ease;
}

.remove-btn:hover {
  background: rgba(255, 0, 0, 0.8);
}

.page-selection-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f9f9f9;
  border-radius: 12px;
}

.page-selection-section h4 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.instruction {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 0.9rem;
}

.input-group {
  position: relative;
  margin-bottom: 1rem;
}

.page-input {
  width: 100%;
  padding: 0.75rem 2.5rem 0.75rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  font-family: monospace;
  transition: border-color 0.2s ease;
}

.page-input:focus {
  outline: none;
  border-color: #667eea;
}

.page-input.error {
  border-color: #ef4444;
}

.clear-input-btn {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s ease;
}

.clear-input-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

.examples {
  margin-bottom: 1rem;
}

.examples p {
  margin: 0 0 0.5rem 0;
  color: #666;
  font-size: 0.9rem;
}

.example-chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.example-chip {
  padding: 0.5rem 1rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  font-family: monospace;
  transition: all 0.2s ease;
}

.example-chip:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  transform: translateY(-2px);
}

.preview {
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 2px solid #667eea;
  margin-bottom: 1rem;
}

.preview h5 {
  margin: 0 0 0.5rem 0;
  color: #667eea;
  font-size: 0.9rem;
  font-weight: 600;
}

.page-list {
  margin: 0;
  color: #333;
  font-family: monospace;
  font-size: 0.95rem;
  word-break: break-word;
}

.validation-error {
  padding: 0.75rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
  color: #c33;
  font-size: 0.9rem;
}

.options-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f9f9f9;
  border-radius: 12px;
}

.options-section h4 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.1rem;
}

.option-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 1rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s ease;
  user-select: none;
}

.radio-label:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.radio-label input[type="radio"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #667eea;
  flex-shrink: 0;
}

.radio-label input[type="radio"]:checked ~ .radio-content .radio-title {
  font-weight: 600;
  color: #667eea;
}

.radio-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.radio-title {
  font-size: 1rem;
  color: #333;
  font-weight: 500;
}

.radio-desc {
  font-size: 0.85rem;
  color: #666;
}

.compress-option {
  padding: 1rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  font-size: 1rem;
  color: #333;
  user-select: none;
}

.checkbox-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #667eea;
}

.checkbox-label span {
  font-weight: 500;
}

.warning-text {
  margin: 0.75rem 0 0 0;
  padding: 0.5rem 0.75rem;
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 6px;
  color: #856404;
  font-size: 0.85rem;
  line-height: 1.4;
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
