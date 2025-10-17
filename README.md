# 📄 DMViewer

**Multi-Format Document Viewer Library** built with Vue.js

A modern, responsive document viewer that supports PDF, images, Word, and Excel files with a beautiful glassmorphism UI design.

![DMViewer Demo](https://img.shields.io/badge/DMViewer-v1.0.0-blue?style=for-the-badge)
![Vue.js](https://img.shields.io/badge/Vue.js-2.6.14-green?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

## ✨ Features

### 📋 **Supported Formats**
- **PDF** - Page navigation, zoom, print
- **Images** (JPG, PNG, GIF, WebP) - Zoom, rotate, print
- **Word** (.doc, .docx) - HTML conversion, print
- **Excel** (.xls, .xlsx, .xlsm) - Table view, sheet switching, CSV/JSON export

### 🎨 **Modern UI/UX**
- **Glassmorphism** design with gradient backgrounds
- **Mobile responsive** with bottom controls
- **Touch-optimized** for mobile devices
- **Smooth animations** and transitions
- **Customizable** themes and colors

### 🔧 **Technical Features**
- **Vue.js 2.6.14** based
- **UMD** format for easy integration
- **No jQuery dependency** (Vue.js only)
- **Modular architecture** with separate viewers
- **Error handling** with user-friendly messages
- **Debug mode** for development

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/Bilecen/dmviewer.git
cd dmviewer

# Install dependencies
npm install

# Start development server
npm run serve
```

### Basic Usage

```html
<!DOCTYPE html>
<html>
<head>
    <!-- Vue.js CDN -->
    <script src="https://unpkg.com/vue@2.6.14/dist/vue.min.js"></script>
    <!-- DMViewer CSS -->
    <link rel="stylesheet" href="dist/dmviewer.css">
</head>
<body>
    <div id="app">
        <!-- File input -->
        <input type="file" @change="loadFile" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx">
        
        <!-- DMViewer Component -->
        <dm-viewer 
            ref="viewer"
            :width="'100%'"
            :height="'500px'"
            :title="'Document Viewer'"
            @error="onError"
        ></dm-viewer>
    </div>

    <!-- DMViewer JavaScript -->
    <script src="dist/dmviewer.js"></script>
    
    <script>
        new Vue({
            el: '#app',
            methods: {
                loadFile(event) {
                    const file = event.target.files[0];
                    if (file) {
                        this.$refs.viewer.loadFile(file);
                    }
                },
                onError(error) {
                    console.error('Viewer Error:', error);
                }
            }
        });
    </script>
</body>
</html>
```

## 📖 Documentation

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | String | `'100%'` | Viewer width |
| `height` | String | `'500px'` | Viewer height |
| `title` | String | `'Document Viewer'` | Header title |
| `viewerType` | String | `'auto'` | Force specific viewer (`'pdf'`, `'image'`, `'word'`, `'excel'`) |
| `showDownload` | Boolean | `true` | Show download button |
| `showPrint` | Boolean | `true` | Show print button |
| `showFullscreen` | Boolean | `true` | Show fullscreen button |
| `showHeader` | Boolean | `true` | Show header |

### Methods

```javascript
// Load file
this.$refs.viewer.loadFile(file);

// Load from URL
this.$refs.viewer.loadSrc('https://example.com/document.pdf');

// Zoom controls
this.$refs.viewer.zoomIn();
this.$refs.viewer.zoomOut();
this.$refs.viewer.resetZoom();

// PDF navigation
this.$refs.viewer.nextPage();
this.$refs.viewer.prevPage();

// Fullscreen
this.$refs.viewer.fullscreen();
```

### Events

```javascript
// Error handling
@error="handleError"

// Document loaded
@loaded="handleLoaded"
```

## 🎯 Examples

Check the `examples/` directory for complete usage examples:

- `vanilla-html-example.html` - Full-featured HTML example
- `simple-example.html` - Basic usage example
- `dmviewer.css` - Standalone CSS file

## 📱 Mobile Support

DMViewer automatically adapts to mobile devices:

- **Bottom controls** on mobile screens
- **Touch-optimized** buttons and gestures
- **Responsive** layout for all screen sizes
- **Swipe gestures** for navigation (coming soon)

## 🛠️ Development

### Project Structure

```
dmviewer/
├── src/
│   ├── components/
│   │   └── DMViewer.vue          # Main Vue component
│   ├── modules/
│   │   ├── PDFViewer.js          # PDF rendering
│   │   ├── ImageViewer.js        # Image rendering
│   │   ├── WordViewer.js         # Word document rendering
│   │   └── ExcelViewer.js        # Excel document rendering
│   ├── styles/
│   │   └── dmviewer.css          # Main styles
│   └── index.js                  # Entry point
├── examples/                     # Usage examples
├── dist/                        # Built files
└── demo/                        # Development demo
```

### Build Commands

```bash
# Development server
npm run serve

# Production build
npm run build

# Clean build
npm run clean
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Vue.js](https://vuejs.org/) - Progressive JavaScript framework
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF rendering
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js) - Word document conversion
- [SheetJS](https://sheetjs.com/) - Excel file processing

## 📞 Support

If you have any questions or need help, please:

1. Check the [Issues](https://github.com/Bilecen/dmviewer/issues) page
2. Create a new issue with detailed description
3. Contact us at [me@muhammettahabilecen.com]

---

**Made with ❤️ by Muhammet Taha Bilecen **
