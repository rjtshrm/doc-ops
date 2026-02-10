<template>
  <div class="pdf-to-images-wrapper">
    <div class="pdf-to-images">
      <h2>PDF to Images</h2>
      <p class="description">
        Convert PDF pages to image files (PNG or JPEG)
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
          <span class="icon">🖼️</span>
          <span>Choose PDF File</span>
        </label>
        <p class="hint">Upload a PDF file to convert</p>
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
            v-if="!isConverting"
            @click="clearFile"
            class="remove-btn"
            title="Remove"
          >
            ✕
          </button>
        </div>

        <div class="options-section">
          <h4>Conversion Options</h4>

          <div class="option-group">
            <label>Image Format:</label>
            <div class="format-options">
              <label class="radio-option">
                <input type="radio" v-model="imageFormat" value="png" />
                <span>PNG (Lossless, larger size)</span>
              </label>
              <label class="radio-option">
                <input type="radio" v-model="imageFormat" value="jpeg" />
                <span>JPEG (Compressed, smaller size)</span>
              </label>
            </div>
          </div>

          <div v-if="imageFormat === 'jpeg'" class="option-group">
            <label>JPEG Quality: {{ jpegQuality }}%</label>
            <input
              type="range"
              v-model.number="jpegQuality"
              min="50"
              max="100"
              class="quality-slider"
            />
            <div class="quality-hint">
              <span>Smaller size</span>
              <span>Better quality</span>
            </div>
          </div>

          <div class="option-group">
            <label>Scale/Resolution:</label>
            <input
              type="range"
              v-model.number="scale"
              min="1"
              max="3"
              step="0.5"
              class="scale-slider"
            />
            <div class="scale-value">{{ scale }}x ({{ getResolutionText() }})</div>
          </div>

          <div class="option-group">
            <label>Pages to Convert:</label>
            <div class="page-selection">
              <label class="radio-option">
                <input type="radio" v-model="pageMode" value="all" />
                <span>All Pages</span>
              </label>
              <label class="radio-option">
                <input type="radio" v-model="pageMode" value="range" />
                <span>Specific Pages</span>
              </label>
            </div>

            <div v-if="pageMode === 'range'" class="page-input-section">
              <input
                v-model="pageSelection"
                type="text"
                placeholder="e.g., 1-5, 7, 9-12"
                class="page-input"
                @input="validatePageSelection"
              />
              <p class="page-examples">Examples: 1, 1-5, 1,3,5, 1-3,7,9-12</p>
              <p v-if="validationError" class="error-message">{{ validationError }}</p>
              <p v-else-if="parsedPages.length > 0" class="success-message">
                ✓ Will convert {{ parsedPages.length }} {{ parsedPages.length === 1 ? 'page' : 'pages' }}
              </p>
            </div>
          </div>
        </div>

        <button
          @click="convertToImages"
          :disabled="isConverting || (pageMode === 'range' && (parsedPages.length === 0 || !!validationError))"
          class="convert-btn"
        >
          <span v-if="!isConverting">🖼️ Convert to Images</span>
          <span v-else>Converting... {{ progress }}%</span>
        </button>

        <div v-if="isConverting" class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>

        <p v-if="error" class="error-message">{{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, toRaw } from 'vue'
import { useRouter } from 'vue-router'
import * as pdfjsLib from 'pdfjs-dist'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

const router = useRouter()
const fileInput = ref(null)
const pdfFile = ref(null)
const pdfDocument = ref(null)
const totalPages = ref(0)
const isConverting = ref(false)
const progress = ref(0)
const error = ref('')

// Conversion options
const imageFormat = ref('jpeg')
const jpegQuality = ref(85)
const scale = ref(2)
const pageMode = ref('all')
const pageSelection = ref('')
const parsedPages = ref([])
const validationError = ref('')

const handleFileSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  error.value = ''
  pdfFile.value = file

  try {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    pdfDocument.value = pdf
    totalPages.value = pdf.numPages
  } catch (err) {
    error.value = 'Failed to load PDF: ' + err.message
    pdfFile.value = null
  }
}

const clearFile = () => {
  pdfFile.value = null
  pdfDocument.value = null
  totalPages.value = 0
  error.value = ''
  pageSelection.value = ''
  parsedPages.value = []
  validationError.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getResolutionText = () => {
  const baseWidth = 595 // A4 width at 72 DPI
  const width = Math.round(baseWidth * scale.value)
  return `~${width}px width`
}

const parsePageSelection = (input) => {
  const pages = new Set()
  const parts = input.split(',').map(p => p.trim()).filter(p => p)

  for (const part of parts) {
    if (part.includes('-')) {
      const [start, end] = part.split('-').map(n => parseInt(n.trim()))
      if (isNaN(start) || isNaN(end)) {
        throw new Error('Invalid range format')
      }
      if (start > end) {
        throw new Error(`Invalid range: ${start}-${end} (start must be ≤ end)`)
      }
      if (start < 1 || end > totalPages.value) {
        throw new Error(`Pages must be between 1 and ${totalPages.value}`)
      }
      for (let i = start; i <= end; i++) {
        pages.add(i)
      }
    } else {
      const page = parseInt(part)
      if (isNaN(page)) {
        throw new Error('Invalid page number')
      }
      if (page < 1 || page > totalPages.value) {
        throw new Error(`Page ${page} is out of range (1-${totalPages.value})`)
      }
      pages.add(page)
    }
  }

  return Array.from(pages).sort((a, b) => a - b)
}

const validatePageSelection = () => {
  if (pageMode.value !== 'range' || !pageSelection.value.trim()) {
    validationError.value = ''
    parsedPages.value = []
    return
  }

  try {
    parsedPages.value = parsePageSelection(pageSelection.value)
    validationError.value = ''
  } catch (err) {
    validationError.value = err.message
    parsedPages.value = []
  }
}

watch(pageMode, () => {
  if (pageMode.value === 'all') {
    validationError.value = ''
    parsedPages.value = []
  } else {
    validatePageSelection()
  }
})

const convertToImages = async () => {
  if (!pdfDocument.value) return

  isConverting.value = true
  progress.value = 0
  error.value = ''

  try {
    const pagesToConvert = pageMode.value === 'all'
      ? Array.from({ length: totalPages.value }, (_, i) => i + 1)
      : parsedPages.value

    const originalName = pdfFile.value.name.replace('.pdf', '')
    const timestamp = Date.now()
    const extension = imageFormat.value === 'png' ? 'png' : 'jpg'
    const isSinglePage = pagesToConvert.length === 1

    // Get raw PDF document to avoid Vue proxy issues with private fields
    const rawPdf = toRaw(pdfDocument.value)

    if (isSinglePage) {
      // For single page, download directly without ZIP
      const pageNumber = pagesToConvert[0]
      progress.value = 50

      const page = await rawPdf.getPage(pageNumber)
      const viewport = page.getViewport({ scale: scale.value })

      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.width = viewport.width
      canvas.height = viewport.height

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise

      progress.value = 75

      // Convert to blob
      const blob = await new Promise((resolve) => {
        if (imageFormat.value === 'png') {
          canvas.toBlob(resolve, 'image/png')
        } else {
          canvas.toBlob(resolve, 'image/jpeg', jpegQuality.value / 100)
        }
      })

      progress.value = 100

      const fileName = `${originalName}-page-${pageNumber}.${extension}`
      saveAs(blob, fileName)
    } else {
      // For multiple pages, create ZIP
      const zip = new JSZip()

      for (let i = 0; i < pagesToConvert.length; i++) {
        const pageNumber = pagesToConvert[i]
        progress.value = Math.round(((i + 1) / pagesToConvert.length) * 100)

        const page = await rawPdf.getPage(pageNumber)
        const viewport = page.getViewport({ scale: scale.value })

        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        canvas.width = viewport.width
        canvas.height = viewport.height

        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise

        // Convert to blob then to ArrayBuffer
        const blob = await new Promise((resolve) => {
          if (imageFormat.value === 'png') {
            canvas.toBlob(resolve, 'image/png')
          } else {
            canvas.toBlob(resolve, 'image/jpeg', jpegQuality.value / 100)
          }
        })

        // Convert blob to ArrayBuffer for JSZip
        const arrayBuffer = await blob.arrayBuffer()

        const fileName = `${originalName}-page-${pageNumber.toString().padStart(3, '0')}.${extension}`
        zip.file(fileName, arrayBuffer)
      }

      // Generate and download ZIP
      const zipBlob = await zip.generateAsync({ type: 'blob' })
      const zipFileName = `${originalName}-images-${timestamp}.zip`
      saveAs(zipBlob, zipFileName)
    }

    clearFile()
  } catch (err) {
    error.value = 'Conversion failed: ' + err.message
    console.error('Error converting PDF to images:', err)
    console.error('Error stack:', err.stack)
  } finally {
    isConverting.value = false
    progress.value = 0
  }
}
</script>

<style scoped>
.pdf-to-images-wrapper {
  min-height: calc(100vh - 80px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
}

.pdf-to-images {
  max-width: 800px;
  width: 100%;
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
  text-align: center;
  font-size: 2rem;
}

.description {
  text-align: center;
  color: #666;
  margin: 0 0 2rem 0;
  font-size: 1rem;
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
  transition: all 0.3s ease;
  font-size: 1.1rem;
  font-weight: 500;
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
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 2rem;
}

.file-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.file-details {
  flex: 1;
  min-width: 0;
}

.file-details h3 {
  margin: 0 0 0.25rem 0;
  color: #333;
  font-size: 1.1rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.remove-btn {
  padding: 0.5rem 0.75rem;
  background: #ff4757;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.remove-btn:hover {
  background: #ff3838;
  transform: scale(1.1);
}

.options-section {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.options-section h4 {
  margin: 0 0 1.5rem 0;
  color: #333;
  font-size: 1.2rem;
}

.option-group {
  margin-bottom: 1.5rem;
}

.option-group:last-child {
  margin-bottom: 0;
}

.option-group > label {
  display: block;
  margin-bottom: 0.75rem;
  color: #555;
  font-weight: 500;
}

.format-options,
.page-selection {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background 0.2s ease;
}

.radio-option:hover {
  background: rgba(102, 126, 234, 0.1);
}

.radio-option input[type="radio"] {
  cursor: pointer;
}

.radio-option span {
  color: #555;
}

.quality-slider,
.scale-slider {
  width: 100%;
  margin-top: 0.5rem;
}

.quality-hint {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #777;
}

.scale-value {
  margin-top: 0.5rem;
  color: #667eea;
  font-weight: 500;
}

.page-input-section {
  margin-top: 1rem;
}

.page-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.page-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.page-examples {
  margin-top: 0.5rem;
  color: #777;
  font-size: 0.85rem;
}

.convert-btn {
  width: 100%;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.convert-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.convert-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.progress-bar {
  margin-top: 1rem;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
}

.error-message {
  color: #ff4757;
  margin-top: 1rem;
  text-align: center;
  font-weight: 500;
}

.success-message {
  color: #2ecc71;
  margin-top: 0.5rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .pdf-to-images {
    padding: 1.5rem;
  }

  h2 {
    font-size: 1.5rem;
  }
}
</style>
