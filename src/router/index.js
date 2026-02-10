import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ImageToPdf from '../components/ImageToPdf.vue'
import CompressPdf from '../components/CompressPdf.vue'
import MergePdf from '../components/MergePdf.vue'
import SplitPdfQuality from '../components/SplitPdfQuality.vue'
import PdfToImages from '../components/PdfToImages.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/pdf-to-images',
    name: 'PdfToImages',
    component: PdfToImages
  },
  {
    path: '/merge-pdf',
    name: 'MergePdf',
    component: MergePdf
  },
  {
    path: '/split-pdf',
    name: 'SplitPdf',
    component: SplitPdfQuality
  },
  {
    path: '/compress-pdf',
    name: 'CompressPdf',
    component: CompressPdf
  },
  {
    path: '/image-to-pdf',
    name: 'ImageToPdf',
    component: ImageToPdf
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
