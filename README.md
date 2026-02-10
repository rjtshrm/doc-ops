# Doc Ops - Privacy-First Document Operations

A powerful, browser-based document operations tool built with Vue 3. Process PDFs and images entirely locally - no uploads, no servers, complete privacy.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

- **📄 Images to PDF** - Combine multiple images (JPEG, PNG, WebP) into a single PDF
- **🔗 Merge PDFs** - Combine multiple PDF files into one document
- **✂️ Split PDF** - Extract specific pages with flexible selection (1-5, 7, 9-12, etc.)
- **🗜️ Compress PDF** - Reduce file size with adjustable quality (10-100%)
- **🖼️ PDF to Images** - Convert PDF pages to PNG or JPEG images

## Why Doc Ops?

- **🔒 Complete Privacy** - All processing happens in your browser, files never leave your computer
- **🚀 No Upload Required** - Instant processing without server uploads
- **💾 No Limits** - Process files of any size (limited only by browser memory)
- **🎨 Modern UI** - Intuitive interface with drag-and-drop support
- **📱 Cross-Platform** - Works on desktop and mobile browsers
- **🌐 Offline Ready** - Works completely offline after initial load

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open http://localhost:3000 in your browser and start processing documents!

## Technology Stack

- **Vue 3** - Modern reactive framework with Composition API
- **Vite** - Lightning-fast build tool
- **pdf-lib** - PDF creation and manipulation
- **pdfjs-dist** - PDF rendering (Mozilla's PDF.js with WebAssembly)
- **JSZip** - ZIP file creation for batch downloads

## Operations Guide

### Images to PDF
1. Upload multiple images
2. Drag to reorder
3. Click "Generate PDF"
4. Download your combined PDF

### Merge PDFs
1. Upload multiple PDFs
2. Drag to reorder
3. Click "Merge PDFs"
4. Download combined document

### Split PDF
1. Upload a PDF file
2. Enter page numbers (e.g., 1-5, 7, 9-12)
3. Choose output mode (single PDF or separate PDFs)
4. Optional: Enable compression
5. Download result

### Compress PDF
1. Upload a PDF file
2. Adjust quality slider (10-100%)
3. Click "Compress PDF"
4. See size reduction and download

### PDF to Images
1. Upload a PDF file
2. Select format (PNG/JPEG) and quality
3. Choose pages (all or specific)
4. Adjust resolution scale
5. Download images (ZIP for multiple pages)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Privacy & Security

✅ All operations run locally in browser
✅ No files uploaded to any server
✅ No data collection or tracking
✅ No analytics or telemetry
✅ Works completely offline
✅ Open source and auditable

## Performance

- Handles large PDFs (100MB+)
- Memory usage scales with file size
- WebAssembly acceleration for PDF rendering
- Canvas-based processing for compression

## Deployment

Deploy to Vercel in minutes:

```bash
npm install -g vercel
vercel
```

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)

**Live Demo:** Your app will be at `https://your-project.vercel.app`

## Monetization

Want to add ads to your deployment? See [ADS-INTEGRATION.md](ADS-INTEGRATION.md) for:
- Google AdSense integration guide
- Ad placement best practices
- Code protection strategies
- Revenue optimization tips

## Development

```bash
# Install dependencies
npm install

# Run dev server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
doc-ops/
├── src/
│   ├── components/         # Vue components for each operation
│   ├── views/              # Page views
│   ├── router/             # Route definitions
│   └── main.js             # App entry point
├── public/                 # Static assets
└── package.json            # Dependencies
```

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

Built with:
- [Vue.js](https://vuejs.org/)
- [Vite](https://vitejs.dev/)
- [pdf-lib](https://pdf-lib.js.org/)
- [PDF.js](https://mozilla.github.io/pdf.js/)
- [JSZip](https://stuk.github.io/jszip/)

---

**Made with ❤️ for privacy-conscious users**

For detailed operation documentation, see [OPERATIONS.md](OPERATIONS.md)
