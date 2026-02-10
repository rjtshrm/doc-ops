<template>
  <div class="compress-pdf-wrapper">
    <div class="compress-pdf">
      <h2>Compress PDF</h2>
      <p class="description">
        Reduce PDF file size by optimizing and compressing. All processing happens in your browser.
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
          <span class="icon">📄</span>
          <span>Choose PDF File</span>
        </label>
        <p class="hint">Upload a PDF file to compress</p>
      </div>

      <div v-if="pdfFile" class="pdf-preview">
        <div class="file-card">
          <div class="file-icon">📄</div>
          <div class="file-details">
            <h3>{{ pdfFile.name }}</h3>
            <p class="file-size">Original Size: {{ formatFileSize(originalSize) }}</p>
            <p v-if="compressedSize" class="file-size compressed">
              Compressed Size: {{ formatFileSize(compressedSize) }}
              <span class="savings">
                ({{ calculateSavings() }}% smaller)
              </span>
            </p>
          </div>
          <button
            v-if="!isCompressing && !compressedSize"
            @click="clearFile"
            class="remove-btn"
            title="Remove"
          >
            ✕
          </button>
        </div>

        <div v-if="!compressedPdfBlob" class="compression-options">
          <h4>Quality Level: {{ quality }}%</h4>
          <p class="quality-hint">
            <span v-if="quality >= 80">High Quality - Larger file size</span>
            <span v-else-if="quality >= 50">Medium Quality - Balanced</span>
            <span v-else>Low Quality - Smaller file size</span>
          </p>
          <div class="slider-container">
            <div class="slider-labels">
              <span>Smaller Size</span>
              <span>Better Quality</span>
            </div>
            <input
              type="range"
              v-model.number="quality"
              min="10"
              max="100"
              step="5"
              class="quality-slider"
            />
            <div class="slider-values">
              <span>10%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
          <p class="recommendation">Recommended: 60-80% for best balance</p>
        </div>

        <div class="actions">
          <button
            v-if="!compressedPdfBlob"
            @click="compressPdf"
            :disabled="isCompressing"
            class="btn btn-primary"
          >
            <span v-if="isCompressing">Compressing...</span>
            <span v-else>Compress PDF</span>
          </button>

          <template v-if="compressedPdfBlob">
            <button @click="downloadCompressed" class="btn btn-primary">
              Download Compressed PDF
            </button>
            <button @click="resetAll" class="btn btn-secondary">
              Compress Another
            </button>
          </template>
        </div>

        <div v-if="isCompressing" class="progress">
          <div class="progress-bar" :style="{ width: progress + '%' }"></div>
          <p>{{ progress }}% Complete</p>
        </div>
      </div>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <div class="info-section">
        <h4>How it works:</h4>
        <ul>
          <li>Removes unnecessary metadata</li>
          <li>Optimizes PDF structure</li>
          <li>Compresses embedded content</li>
          <li>100% private - all processing happens locally</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'
import * as pdfjsLib from 'pdfjs-dist'

// Configure PDF.js worker with unpkg CDN
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

const fileInput = ref(null)
const pdfFile = ref(null)
const originalSize = ref(0)
const compressedSize = ref(0)
const compressedPdfBlob = ref(null)
const isCompressing = ref(false)
const progress = ref(0)
const error = ref('')
const quality = ref(70)

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file && file.type === 'application/pdf') {
    pdfFile.value = file
    originalSize.value = file.size
    compressedSize.value = 0
    compressedPdfBlob.value = null
    error.value = ''
  } else {
    error.value = 'Please select a valid PDF file'
  }
  event.target.value = ''
}

const clearFile = () => {
  pdfFile.value = null
  originalSize.value = 0
  compressedSize.value = 0
  compressedPdfBlob.value = null
  error.value = ''
}

const resetAll = () => {
  clearFile()
  quality.value = 70
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const calculateSavings = () => {
  if (!originalSize.value || !compressedSize.value) return 0
  const savings = ((originalSize.value - compressedSize.value) / originalSize.value) * 100
  return Math.round(savings)
}

const compressPdf = async () => {
  if (!pdfFile.value) return

  isCompressing.value = true
  progress.value = 0
  error.value = ''

  try {
    progress.value = 10

    // Load PDF with PDF.js to extract pages as images
    const arrayBuffer = await pdfFile.value.arrayBuffer()
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise

    progress.value = 20

    const numPages = pdf.numPages
    const newPdfDoc = await PDFDocument.create()

    // Calculate scale and quality based on slider
    // quality: 10-100
    // Scale: Higher quality = higher resolution
    const scale = 1.0 + (quality.value / 100) * 2.0 // Range: 1.0 to 3.0
    const jpegQuality = quality.value / 100 // Convert to 0.1 - 1.0

    // Process each page
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum)
      const viewport = page.getViewport({ scale })

      // Create canvas to render page
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')
      canvas.width = viewport.width
      canvas.height = viewport.height

      // Render page to canvas
      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise

      // Convert canvas to compressed JPEG
      const imageDataUrl = canvas.toDataURL('image/jpeg', jpegQuality)

      // Add compressed image to new PDF
      const pdfPage = newPdfDoc.addPage([viewport.width, viewport.height])
      const jpegImage = await newPdfDoc.embedJpg(imageDataUrl)

      pdfPage.drawImage(jpegImage, {
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height
      })

      progress.value = 20 + ((pageNum / numPages) * 70)
    }

    progress.value = 90

    // Remove metadata
    newPdfDoc.setTitle('')
    newPdfDoc.setAuthor('')
    newPdfDoc.setSubject('')
    newPdfDoc.setKeywords([])
    newPdfDoc.setProducer('')
    newPdfDoc.setCreator('')

    // Save compressed PDF
    const pdfBytes = await newPdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false
    })

    progress.value = 100

    const blob = new Blob([pdfBytes], { type: 'application/pdf' })
    compressedPdfBlob.value = blob
    compressedSize.value = blob.size

    isCompressing.value = false
  } catch (err) {
    console.error('Error compressing PDF:', err)
    error.value = 'Failed to compress PDF. The file might be corrupted or password-protected.'
    isCompressing.value = false
  }
}

const downloadCompressed = () => {
  if (!compressedPdfBlob.value) return

  const originalName = pdfFile.value.name.replace('.pdf', '')
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
  saveAs(compressedPdfBlob.value, `${originalName}-compressed-${timestamp}.pdf`)
}
</script>

<style scoped>
.compress-pdf-wrapper {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.compress-pdf {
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

.pdf-preview {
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
  margin: 0.25rem 0 0 0;
  color: #666;
  font-size: 0.9rem;
}

.file-size.compressed {
  color: #667eea;
  font-weight: 600;
}

.savings {
  color: #10b981;
  font-weight: 700;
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

.compression-options {
  margin-bottom: 2rem;
}

.compression-options h4 {
  margin: 0 0 0.5rem 0;
  color: #333;
  text-align: center;
  font-size: 1.5rem;
}

.quality-hint {
  text-align: center;
  color: #667eea;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  font-size: 1rem;
}

.slider-container {
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.quality-slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(to right, #ef4444 0%, #f59e0b 25%, #10b981 50%, #3b82f6 75%, #667eea 100%);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
}

.quality-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  border: 3px solid #667eea;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease;
}

.quality-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.quality-slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  border: 3px solid #667eea;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease;
}

.quality-slider::-moz-range-thumb:hover {
  transform: scale(1.2);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.slider-values {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: #999;
}

.recommendation {
  text-align: center;
  color: #10b981;
  font-size: 0.9rem;
  margin: 0;
  font-style: italic;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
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
