<template>
  <div class="image-to-pdf-wrapper">
    <div class="image-to-pdf">
      <h2>Images to PDF Converter</h2>
      <p class="description">
        Select multiple images to combine them into a single PDF file. All processing happens in your browser.
      </p>

    <div class="upload-section">
      <input
        ref="fileInput"
        type="file"
        multiple
        accept="image/jpeg,image/jpg,image/png,image/webp"
        @change="handleFileSelect"
        class="file-input"
        id="file-input"
      />
      <label for="file-input" class="file-label">
        <span class="icon">📁</span>
        <span>Choose Images</span>
      </label>
      <p class="hint">Supported formats: JPEG, PNG, WebP</p>
    </div>

    <div v-if="images.length > 0" class="images-preview">
      <h3>Selected Images ({{ images.length }})</h3>
      <p class="drag-hint">Drag and drop images to reorder them</p>
      <TransitionGroup name="list" tag="div" class="images-grid">
        <div
          v-for="(image, index) in images"
          :key="image.id"
          class="image-item"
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
          <div class="page-number">Page {{ index + 1 }}</div>
          <img :src="image.preview" :alt="image.file.name" draggable="false" />
          <div class="image-info">
            <p class="image-name">{{ image.file.name }}</p>
            <p class="image-size">{{ formatFileSize(image.file.size) }}</p>
          </div>
          <button
            @click="removeImage(index)"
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
          @click="convertToPdf"
          :disabled="isConverting"
          class="btn btn-primary"
        >
          <span v-if="isConverting">Converting...</span>
          <span v-else>Convert to PDF</span>
        </button>
      </div>

      <div v-if="isConverting" class="progress">
        <div class="progress-bar" :style="{ width: progress + '%' }"></div>
        <p>{{ progress }}% Complete</p>
      </div>
    </div>

    <div v-if="error" class="error">
      {{ error }}
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'

const fileInput = ref(null)
const images = ref([])
const isConverting = ref(false)
const progress = ref(0)
const error = ref('')
const draggedIndex = ref(null)
const dragOverIndex = ref(null)
const droppedIndex = ref(null)
let imageIdCounter = 0

const handleFileSelect = (event) => {
  const files = Array.from(event.target.files)
  error.value = ''

  files.forEach((file) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        images.value.push({
          id: ++imageIdCounter,
          file: file,
          preview: e.target.result
        })
      }
      reader.readAsDataURL(file)
    }
  })

  event.target.value = ''
}

const removeImage = (index) => {
  images.value.splice(index, 1)
}

const clearAll = () => {
  images.value = []
  progress.value = 0
  error.value = ''
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const handleDragStart = (index, event) => {
  draggedIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/html', event.target.innerHTML)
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
    const draggedItem = images.value[dragIndex]
    const newImages = [...images.value]

    newImages.splice(dragIndex, 1)
    newImages.splice(dropIndex, 0, draggedItem)

    images.value = newImages

    droppedIndex.value = dropIndex
    setTimeout(() => {
      droppedIndex.value = null
    }, 600)
  }

  draggedIndex.value = null
  dragOverIndex.value = null
}

const convertToPdf = async () => {
  if (images.value.length === 0) return

  isConverting.value = true
  progress.value = 0
  error.value = ''

  try {
    const pdfDoc = await PDFDocument.create()

    for (let i = 0; i < images.value.length; i++) {
      const imageData = images.value[i].preview
      const imageType = images.value[i].file.type

      let embeddedImage
      if (imageType === 'image/png') {
        embeddedImage = await pdfDoc.embedPng(imageData)
      } else if (imageType === 'image/jpeg' || imageType === 'image/jpg') {
        embeddedImage = await pdfDoc.embedJpg(imageData)
      } else {
        const img = await createImageBitmap(images.value[i].file)
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const jpegData = canvas.toDataURL('image/jpeg')
        embeddedImage = await pdfDoc.embedJpg(jpegData)
      }

      const page = pdfDoc.addPage()
      const { width: imgWidth, height: imgHeight } = embeddedImage.scale(1)

      const pageWidth = page.getWidth()
      const pageHeight = page.getHeight()

      let scale = Math.min(pageWidth / imgWidth, pageHeight / imgHeight)
      scale = Math.min(scale, 1)

      const scaledWidth = imgWidth * scale
      const scaledHeight = imgHeight * scale

      const x = (pageWidth - scaledWidth) / 2
      const y = (pageHeight - scaledHeight) / 2

      page.drawImage(embeddedImage, {
        x,
        y,
        width: scaledWidth,
        height: scaledHeight
      })

      progress.value = Math.round(((i + 1) / images.value.length) * 100)
    }

    const pdfBytes = await pdfDoc.save()
    const blob = new Blob([pdfBytes], { type: 'application/pdf' })
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    saveAs(blob, `images-to-pdf-${timestamp}.pdf`)

    setTimeout(() => {
      isConverting.value = false
      clearAll()
    }, 500)
  } catch (err) {
    console.error('Error converting to PDF:', err)
    error.value = 'Failed to convert images to PDF. Please try again.'
    isConverting.value = false
  }
}
</script>

<style scoped>
.image-to-pdf-wrapper {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.image-to-pdf {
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

.images-preview {
  margin-top: 2rem;
}

.images-preview h3 {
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

.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

/* Smooth transition for moving items during reorder */
.list-move {
  transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1),
              opacity 0.4s ease;
}

/* Ensure items don't transition when being dragged */
.image-item.dragging {
  transition: none !important;
}

/* Smooth entry and exit animations */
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

.image-item {
  position: relative;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  cursor: grab;
  user-select: none;
  animation: fadeIn 0.3s ease-out;
}

.image-item:active {
  cursor: grabbing;
}

.image-item:hover {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  transform: translateY(-4px) scale(1.02);
  animation: pulse 0.6s ease-in-out;
}

.image-item.dragging {
  opacity: 0.7;
  transform: scale(1.05) rotate(3deg);
  border-color: #764ba2;
  box-shadow: 0 8px 24px rgba(118, 75, 162, 0.4);
  z-index: 1000;
  animation: shake 0.3s ease-in-out;
  transition: none !important;
}

.image-item.drag-over {
  border-color: #667eea;
  border-style: dashed;
  background: rgba(102, 126, 234, 0.1);
  transform: scale(1.05);
  animation: bounce 0.4s ease-in-out;
}

.image-item.dropped {
  animation: drop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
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

@keyframes pulse {
  0%, 100% {
    transform: translateY(-4px) scale(1.02);
  }
  50% {
    transform: translateY(-6px) scale(1.03);
  }
}

@keyframes shake {
  0%, 100% {
    transform: scale(1.05) rotate(3deg);
  }
  25% {
    transform: scale(1.05) rotate(-2deg);
  }
  75% {
    transform: scale(1.05) rotate(4deg);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: scale(1.05);
  }
  25% {
    transform: scale(1.08);
  }
  50% {
    transform: scale(1.03);
  }
  75% {
    transform: scale(1.06);
  }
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
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  font-size: 1.1rem;
  font-weight: bold;
  z-index: 2;
  letter-spacing: -2px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;
  pointer-events: none;
}

.image-item:hover .drag-handle {
  background: rgba(102, 126, 234, 0.95);
  transform: scale(1.15) rotate(-5deg);
  animation: wiggle 0.5s ease-in-out;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}

.image-item:active .drag-handle {
  transform: scale(1.05);
  background: rgba(118, 75, 162, 0.95);
}

.page-number {
  position: absolute;
  bottom: 3.5rem;
  left: 0.5rem;
  background: rgba(102, 126, 234, 0.9);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 2;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.image-item:hover .page-number {
  transform: scale(1.1);
  background: rgba(118, 75, 162, 0.9);
}

.image-item img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  display: block;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;
}

.image-item:hover img {
  transform: scale(1.05);
}

.image-item.dragging img {
  transform: scale(0.95);
}

.image-info {
  user-select: none;
}

@keyframes wiggle {
  0%, 100% {
    transform: scale(1.1) rotate(-5deg);
  }
  25% {
    transform: scale(1.1) rotate(-8deg);
  }
  50% {
    transform: scale(1.1) rotate(-2deg);
  }
  75% {
    transform: scale(1.1) rotate(-6deg);
  }
}

.image-info {
  padding: 0.5rem;
  background: #f9f9f9;
}

.image-name {
  font-size: 0.85rem;
  color: #333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image-size {
  font-size: 0.75rem;
  color: #999;
  margin: 0.25rem 0 0 0;
}

.remove-btn {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(0, 0, 0, 0.7);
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
</style>
