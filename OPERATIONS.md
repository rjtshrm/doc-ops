# Doc Ops - Document Operations Tool

A powerful, privacy-focused document operations tool that runs entirely in your browser. No uploads, no servers, no tracking - all processing happens locally on your machine.

## Features Overview

✅ **Images to PDF** - Combine multiple images into a single PDF
✅ **Merge PDFs** - Combine multiple PDFs into one document
✅ **Split PDF** - Extract specific pages from PDFs
✅ **Compress PDF** - Reduce PDF file size with quality control
✅ **PDF to Images** - Convert PDF pages to PNG or JPEG images

**Key Benefits:**
- 🔒 Complete privacy - all processing happens locally in your browser
- 🚀 No server uploads - instant processing
- 💾 No file size limits (except browser memory)
- 🎨 Modern, intuitive UI with drag-and-drop support
- 📱 Works on desktop and mobile browsers
- 🌐 Works offline after initial load

## Quick Start

1. Clone or download this repository
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`
4. Open http://localhost:3000 in your browser
5. Start processing documents locally!

## Implemented Operations

### 1. Images to PDF ✅
**Status:** Implemented
**Description:** Combine multiple images (JPEG, PNG, WebP) into a single PDF file.
**Features:**
- Multi-file selection
- Drag and drop reordering
- Image preview with file info
- Automatic page sizing and centering
- Smooth animations
- Progress tracking
- Local processing (no upload needed)

**Use Cases:**
- Combine scanned documents
- Create photo albums
- Convert receipts to PDF
- Merge screenshots into one document

---

### 2. Compress PDF ✅
**Status:** Implemented
**Description:** Reduce PDF file size using canvas-based rendering and JPEG compression.
**Features:**
- Quality slider (10-100%) for fine-grained control
- Shows original and compressed file sizes with percentage saved
- Canvas-based rendering for maximum compression
- Adjustable resolution scaling (1.0x - 3.0x based on quality)
- Dynamic JPEG quality adjustment
- Real-time compression preview
- Progress tracking with percentage
- Achieves significant size reduction (e.g., 250MB → 2MB)
- Local processing (no upload needed)

**Use Cases:**
- Reduce file size for email attachments
- Save storage space
- Optimize PDFs for web sharing
- Meet file size upload limits
- Compress scanned documents

---

### 3. Merge PDFs ✅
**Status:** Implemented
**Description:** Combine multiple PDF files into a single PDF document.
**Features:**
- Multi-file PDF selection
- Drag and drop reordering
- Shows page count for each PDF
- Preview with file details
- Progress tracking
- Local processing (no upload needed)

**Use Cases:**
- Combine contract documents
- Merge reports
- Consolidate invoices

---

### 4. Split PDF ✅
**Status:** Implemented
**Description:** Extract specific pages from a PDF file with optional compression.
**Features:**
- Flexible page selection (e.g., 1, 1-5, 1,3,5, 1-3,7,9-12)
- Two output modes: Single PDF or Separate PDFs (ZIP)
- Optional compression (defaults to OFF for quality preservation)
- High-quality compression settings when enabled (scale: 2.0, JPEG: 85%)
- PDF optimization when compression is disabled
- Real-time page validation
- Progress tracking
- Local processing (no upload needed)

**Use Cases:**
- Extract relevant pages from large documents
- Remove unwanted pages
- Create separate files per chapter
- Split documents for different recipients

---

### 5. PDF to Images ✅
**Status:** Implemented
**Description:** Convert PDF pages to individual image files (PNG or JPEG).
**Features:**
- Convert all pages or specific page ranges
- Format selection: PNG (lossless) or JPEG (compressed)
- Adjustable JPEG quality (50-100%)
- Adjustable scale/resolution (1x-3x)
- Flexible page selection syntax
- Automatic ZIP packaging for multiple images
- Direct download for single page
- Progress tracking
- Local processing (no upload needed)

**Use Cases:**
- Extract diagrams from PDFs
- Create thumbnails
- Share specific PDF pages as images
- Convert presentations to image format

---

## Additional Operations (Future)

### 6. Rotate PDF Pages
- Rotate individual or all pages
- 90°, 180°, 270° rotation options

### 7. Watermark PDF
- Add text or image watermarks
- Position and opacity control

### 8. PDF Metadata Editor
- Edit title, author, subject
- View file properties

### 9. Create ZIP Archive
- Combine multiple files into ZIP
- Password protection option

### 10. Extract ZIP Archive
- Unzip files in browser
- Preview contents before extraction

---

## Technical Details

### Technology Stack
- **Framework:** Vue 3 (Composition API with `<script setup>`)
- **Build Tool:** Vite
- **Routing:** Vue Router 4
- **Styling:** Scoped CSS with modern gradients and animations

### Core Libraries
- **pdf-lib** (v1.17.1) - PDF creation, manipulation, and merging
- **pdfjs-dist** (v5.4.530) - PDF rendering and page extraction (with WebAssembly worker)
- **file-saver** (v2.0.5) - Cross-browser file download functionality
- **pica** (v9.0.1) - High-quality image resizing with Lanczos filter
- **JSZip** (v3.10.1) - ZIP file creation for batch downloads
- **vue-router** (v4.5.0) - Client-side routing

### Implementation Highlights
- **Drag-and-Drop:** Uses HTML5 Drag & Drop API with Vue TransitionGroup for smooth animations
- **Canvas Rendering:** PDF pages rendered to canvas for compression and image conversion
- **Reactive Design:** Vue 3 reactivity with `toRaw()` for handling library objects with private fields
- **Progress Tracking:** Real-time progress bars for all long-running operations
- **Page Selection Parser:** Custom parser supporting ranges (1-5), lists (1,3,5), and combinations (1-3,7,9-12)
- **ZIP Packaging:** Automatic ZIP creation for multi-file downloads

### Privacy & Security
- ✅ All operations run locally in browser
- ✅ No files uploaded to any server
- ✅ No data collection or tracking
- ✅ No analytics or telemetry
- ✅ Works completely offline (after initial page load)
- ✅ Files never leave your computer
- ✅ Source code is open and auditable

### Browser Compatibility
- **Supported:** Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Requirements:** JavaScript enabled, modern browser with ES6+ support
- **Limitations:** File size limited by available browser memory (typically 2-4GB)
- **Recommended:** Desktop browsers for best performance with large files

### Performance Considerations
- Large PDFs (>100MB) may take time to process
- Memory usage scales with file size and page count
- Canvas operations are CPU-intensive
- WebAssembly worker used for PDF.js improves rendering performance

---

## Project Structure

```
doc-ops/
├── src/
│   ├── components/
│   │   ├── ImageToPdf.vue        # Images to PDF converter
│   │   ├── CompressPdf.vue       # PDF compression tool
│   │   ├── MergePdf.vue          # PDF merger
│   │   ├── SplitPdfQuality.vue   # PDF splitter with quality options
│   │   └── PdfToImages.vue       # PDF to images converter
│   ├── views/
│   │   └── Home.vue              # Landing page with operation cards
│   ├── router/
│   │   └── index.js              # Route definitions
│   ├── App.vue                   # Root component
│   ├── main.js                   # Application entry point
│   └── style.css                 # Global styles
├── public/                        # Static assets
├── index.html                     # HTML entry point
├── package.json                   # Dependencies
├── vite.config.js                 # Vite configuration
└── OPERATIONS.md                  # This file
```

## Development Progress

### Core Features (100% Complete)
- [x] Project setup with Vue 3 + Vite
- [x] UI/UX design with operation cards and gradient themes
- [x] Vue Router setup for clean navigation
- [x] Responsive design for desktop and mobile
- [x] Error handling and user feedback
- [x] Progress tracking for all operations

### Implemented Operations (5/5)
- [x] Images to PDF with full drag-and-drop reordering
- [x] Compress PDF with adjustable quality slider (10-100%)
- [x] Merge PDFs with drag-and-drop reordering
- [x] Split PDF with flexible page selection and optional compression
- [x] PDF to Images with format selection and quality controls

### Future Enhancements
- [ ] Rotate PDF pages
- [ ] Add watermarks to PDFs
- [ ] Edit PDF metadata
- [ ] Password protect PDFs
- [ ] Remove password from PDFs
- [ ] OCR text extraction
- [ ] PDF form filling
- [ ] Create ZIP archives
- [ ] Extract ZIP archives

---

**Version:** 1.0.0
**Last Updated:** January 18, 2026
**Status:** Production Ready
