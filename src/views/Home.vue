<template>
  <div class="home">
    <div class="operations-grid">
      <router-link
        v-for="operation in operations"
        :key="operation.id"
        :to="operation.route"
        class="operation-card"
        :class="{ disabled: !operation.implemented }"
        @click.prevent="handleClick(operation)"
      >
        <div class="icon">{{ operation.icon }}</div>
        <h3>{{ operation.title }}</h3>
        <p>{{ operation.description }}</p>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const operations = ref([
  {
    id: 'image-to-pdf',
    title: 'Images to PDF',
    description: 'Combine multiple images (JPEG, PNG) into a single PDF',
    icon: '📄',
    implemented: true,
    route: '/image-to-pdf'
  },
  {
    id: 'merge-pdf',
    title: 'Merge PDFs',
    description: 'Combine multiple PDF files into one',
    icon: '📚',
    implemented: true,
    route: '/merge-pdf'
  },
  {
    id: 'split-pdf',
    title: 'Split PDF',
    description: 'Extract specific pages from a PDF',
    icon: '✂️',
    implemented: true,
    route: '/split-pdf'
  },
  {
    id: 'compress-pdf',
    title: 'Compress PDF',
    description: 'Reduce PDF file size',
    icon: '🗜️',
    implemented: true,
    route: '/compress-pdf'
  },
  {
    id: 'pdf-to-images',
    title: 'PDF to Images',
    description: 'Convert PDF pages to image files',
    icon: '🖼️',
    implemented: true,
    route: '/pdf-to-images'
  }
])

const handleClick = (operation) => {
  if (operation.implemented) {
    router.push(operation.route)
  }
}
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

.operations-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  justify-content: center;
}

.operation-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: relative;
  text-decoration: none;
  display: block;
  width: 350px;
  flex-shrink: 0;
}

.operation-card:hover:not(.disabled) {
  transform: translateY(-5px);
  box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
}

.operation-card.disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.operation-card h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.5rem;
}

.operation-card p {
  margin: 0;
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
}
</style>
