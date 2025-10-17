<template>
  <div class="dm-viewer" :style="{ width: width, height: height }">
    <!-- Header -->
    <div class="dm-viewer-header" v-if="showHeader">
      <h3 class="dm-viewer-title">{{ title }}</h3>
      <div class="dm-viewer-controls">
        <!-- Format-specific controls -->
        <template v-if="currentViewer === 'pdf'">
          <button 
            class="dm-viewer-btn dm-viewer-btn-secondary" 
            @click="prevPage" 
            :disabled="!pdfViewer || pdfViewer.currentPage <= 1"
          >
            ← Önceki
          </button>
          <span class="dm-viewer-page-info">
            {{ pdfViewer ? pdfViewer.currentPage : 0 }} / {{ pdfViewer ? pdfViewer.totalPages : 0 }}
          </span>
          <button 
            class="dm-viewer-btn dm-viewer-btn-secondary" 
            @click="nextPage" 
            :disabled="!pdfViewer || pdfViewer.currentPage >= pdfViewer.totalPages"
          >
            Sonraki →
          </button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomOut">-</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="resetZoom">Reset</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomIn">+</button>
        </template>

        <template v-if="currentViewer === 'image'">
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomOut">-</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="resetZoom">Reset</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomIn">+</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="rotate">↻</button>
        </template>

        <template v-if="currentViewer === 'excel'">
          <select 
            class="dm-viewer-btn" 
            @change="switchSheet" 
            v-if="excelViewer && excelViewer.getSheetNames().length > 1"
          >
            <option 
              v-for="sheet in excelViewer.getSheetNames()" 
              :key="sheet" 
              :value="sheet"
              :selected="sheet === excelViewer.getCurrentSheet()"
            >
              {{ sheet }}
            </option>
          </select>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="exportToCSV">CSV İndir</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="exportToJSON">JSON İndir</button>
        </template>

        <!-- Common controls -->
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="download" v-if="showDownload">
          İndir
        </button>
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="print" v-if="showPrint">
          Yazdır
        </button>
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="fullscreen" v-if="showFullscreen">
          Tam Ekran
        </button>
      </div>
    </div>

    <!-- Content Area -->
    <div class="dm-viewer-content" ref="contentArea">
      <!-- Content will be rendered here by the specific viewers -->
    </div>
    
    <!-- Mobile Controls -->
    <div class="dm-viewer-mobile-controls">
      <div class="dm-viewer-controls">
        <!-- Format-specific controls -->
        <template v-if="currentViewer === 'pdf'">
          <button 
            class="dm-viewer-btn dm-viewer-btn-secondary" 
            @click="prevPage" 
            :disabled="!pdfViewer || pdfViewer.currentPage <= 1"
            title="Önceki Sayfa"
          >
            ←
          </button>
          <button 
            class="dm-viewer-btn dm-viewer-btn-secondary" 
            @click="nextPage" 
            :disabled="!pdfViewer || pdfViewer.currentPage >= pdfViewer.totalPages"
            title="Sonraki Sayfa"
          >
            →
          </button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomOut" title="Uzaklaştır">-</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="resetZoom" title="Sıfırla">Reset</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomIn" title="Yakınlaştır">+</button>
        </template>

        <template v-if="currentViewer === 'image'">
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomOut" title="Uzaklaştır">-</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="resetZoom" title="Sıfırla">Reset</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="zoomIn" title="Yakınlaştır">+</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="rotate" title="Döndür">↻</button>
        </template>

        <template v-if="currentViewer === 'excel'">
          <select 
            class="dm-viewer-btn" 
            @change="switchSheet" 
            v-if="excelViewer && excelViewer.getSheetNames().length > 1"
            title="Sayfa Seç"
          >
            <option 
              v-for="sheet in excelViewer.getSheetNames()" 
              :key="sheet" 
              :value="sheet"
              :selected="sheet === excelViewer.getCurrentSheet()"
            >
              {{ sheet }}
            </option>
          </select>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="exportToCSV" title="CSV İndir">CSV</button>
          <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="exportToJSON" title="JSON İndir">JSON</button>
        </template>

        <!-- Common controls -->
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="download" v-if="showDownload" title="İndir">İndir</button>
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="print" v-if="showPrint" title="Yazdır">Yazdır</button>
        <button class="dm-viewer-btn dm-viewer-btn-secondary" @click="fullscreen" v-if="showFullscreen" title="Tam Ekran">Tam Ekran</button>
      </div>
    </div>
  </div>
</template>

<script>
import PDFViewer from '../modules/PDFViewer';
import ImageViewer from '../modules/ImageViewer';
import WordViewer from '../modules/WordViewer';
import ExcelViewer from '../modules/ExcelViewer';

export default {
  name: 'DMViewer',
  props: {
    // File source
    src: {
      type: String,
      default: ''
    },
    file: {
      type: File,
      default: null
    },
    buffer: {
      type: ArrayBuffer,
      default: null
    },
    
    // Display options
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '500px'
    },
    title: {
      type: String,
      default: 'Document Viewer'
    },
    
    // Control options
    showHeader: {
      type: Boolean,
      default: true
    },
    showDownload: {
      type: Boolean,
      default: true
    },
    showPrint: {
      type: Boolean,
      default: true
    },
    showFullscreen: {
      type: Boolean,
      default: true
    },
    
    // Viewer options
    autoDetect: {
      type: Boolean,
      default: true
    },
    viewerType: {
      type: String,
      default: 'auto', // auto, pdf, image, word, excel
      validator: value => ['auto', 'pdf', 'image', 'word', 'excel'].includes(value)
    }
  },
  
  data() {
    return {
      currentViewer: null,
      pdfViewer: null,
      imageViewer: null,
      wordViewer: null,
      excelViewer: null,
      isFullscreen: false,
      currentFile: null, // Internal file state
      currentSrc: null,  // Internal src state
      currentBuffer: null // Internal buffer state
    };
  },
  
  mounted() {
    this.initializeViewers();
    this.loadDocument();
  },
  
  watch: {
    src(newSrc) {
      this.currentSrc = newSrc;
      this.currentFile = null;
      this.currentBuffer = null;
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    file(newFile) {
      this.currentFile = newFile;
      this.currentSrc = null;
      this.currentBuffer = null;
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    buffer(newBuffer) {
      this.currentBuffer = newBuffer;
      this.currentFile = null;
      this.currentSrc = null;
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    // Watch internal state changes
    currentFile(newFile) {
      console.log('DMViewer: currentFile changed:', newFile ? newFile.name : 'null');
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    currentSrc(newSrc) {
      console.log('DMViewer: currentSrc changed:', newSrc);
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    currentBuffer(newBuffer) {
      console.log('DMViewer: currentBuffer changed:', newBuffer ? 'buffer' : 'null');
      this.destroyCurrentViewer();
      this.loadDocument();
    }
  },
  
  beforeDestroy() {
    this.destroyViewers();
  },
  
  methods: {
    initializeViewers() {
      this.pdfViewer = new PDFViewer(this.$refs.contentArea);
      this.imageViewer = new ImageViewer(this.$refs.contentArea);
      this.wordViewer = new WordViewer(this.$refs.contentArea);
      this.excelViewer = new ExcelViewer(this.$refs.contentArea);
    },
    
    async loadDocument() {
      console.log('DMViewer: loadDocument called with:', {
        currentSrc: this.currentSrc,
        currentFile: this.currentFile ? this.currentFile.name : null,
        currentBuffer: this.currentBuffer ? 'buffer' : null
      });

      if (!this.currentSrc && !this.currentFile && !this.currentBuffer) {
        console.log('DMViewer: No file/src/buffer, showing empty state');
        this.showEmptyState();
        return;
      }

      try {
        const fileType = this.detectFileType();
        console.log('DMViewer: Detected file type:', fileType);
        this.currentViewer = fileType;
        
        switch (fileType) {
          case 'pdf':
            console.log('DMViewer: Loading PDF');
            await this.loadPDF();
            break;
          case 'image':
            console.log('DMViewer: Loading Image');
            await this.loadImage();
            break;
          case 'word':
            console.log('DMViewer: Loading Word');
            await this.loadWord();
            break;
          case 'excel':
            console.log('DMViewer: Loading Excel');
            await this.loadExcel();
            break;
          default:
            console.log('DMViewer: Unsupported format');
            this.showUnsupportedFormat();
        }
      } catch (error) {
        console.error('DMViewer: Document loading error:', error);
        this.$emit('error', error);
      }
    },
    
    detectFileType() {
      console.log('DMViewer: detectFileType called');
      console.log('DMViewer: viewerType:', this.viewerType);
      
      if (this.viewerType !== 'auto') {
        console.log('DMViewer: Using manual viewerType:', this.viewerType);
        return this.viewerType;
      }
      
      let fileName = '';
      let mimeType = '';
      
      if (this.currentFile) {
        fileName = this.currentFile.name.toLowerCase();
        mimeType = this.currentFile.type;
        console.log('DMViewer: File info - name:', fileName, 'type:', mimeType);
      } else if (this.currentSrc) {
        fileName = this.currentSrc.toLowerCase();
        // Try to get mime type from URL
        const extension = fileName.split('.').pop();
        mimeType = this.getMimeTypeFromExtension(extension);
        console.log('DMViewer: Src info - name:', fileName, 'extension:', extension, 'mimeType:', mimeType);
      }
      
      // PDF detection
      if (fileName.endsWith('.pdf') || mimeType === 'application/pdf') {
        console.log('DMViewer: Detected as PDF');
        return 'pdf';
      }
      
      // Image detection
      if (fileName.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/) || 
          mimeType.startsWith('image/')) {
        console.log('DMViewer: Detected as Image');
        return 'image';
      }
      
      // Excel detection (önce Excel kontrol et)
      if (fileName.match(/\.(xls|xlsx)$/) || 
          mimeType.includes('spreadsheet') || 
          mimeType.includes('excel') ||
          mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
          mimeType === 'application/vnd.ms-excel') {
        console.log('DMViewer: Detected as Excel');
        return 'excel';
      }
      
      // Word detection (Excel'den sonra kontrol et)
      if (fileName.match(/\.(doc|docx)$/) || 
          mimeType.includes('word') || 
          mimeType.includes('document') ||
          mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          mimeType === 'application/msword') {
        console.log('DMViewer: Detected as Word');
        return 'word';
      }
      
      console.log('DMViewer: Unknown file type');
      return 'unknown';
    },
    
    getMimeTypeFromExtension(extension) {
      const mimeTypes = {
        'pdf': 'application/pdf',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'xlsm': 'application/vnd.ms-excel.sheet.macroEnabled.12'
      };
      return mimeTypes[extension] || '';
    },
    
    async loadPDF() {
      if (this.currentFile) {
        const arrayBuffer = await this.fileToArrayBuffer(this.currentFile);
        await this.pdfViewer.loadPDFFromBuffer(arrayBuffer);
      } else if (this.currentBuffer) {
        await this.pdfViewer.loadPDFFromBuffer(this.currentBuffer);
      } else if (this.currentSrc) {
        await this.pdfViewer.loadPDF(this.currentSrc);
      }
    },
    
    async loadImage() {
      if (this.currentFile) {
        await this.imageViewer.loadImageFromFile(this.currentFile);
      } else if (this.currentSrc) {
        await this.imageViewer.loadImage(this.currentSrc);
      }
    },
    
    async loadWord() {
      if (this.currentFile) {
        await this.wordViewer.loadWordFromFile(this.currentFile);
      } else if (this.currentBuffer) {
        await this.wordViewer.loadWordFromBuffer(this.currentBuffer);
      } else if (this.currentSrc) {
        await this.wordViewer.loadWord(this.currentSrc);
      }
    },
    
    async loadExcel() {
      console.log('DMViewer: loadExcel called');
      console.log('DMViewer: currentFile:', this.currentFile);
      console.log('DMViewer: currentBuffer:', this.currentBuffer);
      console.log('DMViewer: currentSrc:', this.currentSrc);
      console.log('DMViewer: excelViewer:', this.excelViewer);
      
      try {
        if (this.currentFile) {
          console.log('DMViewer: Loading Excel from file:', this.currentFile.name);
          await this.excelViewer.loadExcelFromFile(this.currentFile);
        } else if (this.currentBuffer) {
          console.log('DMViewer: Loading Excel from buffer');
          await this.excelViewer.loadExcelFromBuffer(this.currentBuffer);
        } else if (this.currentSrc) {
          console.log('DMViewer: Loading Excel from src:', this.currentSrc);
          await this.excelViewer.loadExcel(this.currentSrc);
        }
        console.log('DMViewer: Excel loaded successfully');
      } catch (error) {
        console.error('DMViewer: Error in loadExcel:', error);
        throw error;
      }
    },
    
    // PDF controls
    nextPage() {
      console.log('Next page clicked, pdfViewer:', this.pdfViewer);
      if (this.pdfViewer) {
        this.pdfViewer.nextPage();
      }
    },
    
    prevPage() {
      console.log('Prev page clicked, pdfViewer:', this.pdfViewer);
      if (this.pdfViewer) {
        this.pdfViewer.prevPage();
      }
    },
    
    // Zoom controls
    zoomIn() {
      console.log('DMViewer: zoomIn called');
      console.log('DMViewer: currentViewer:', this.currentViewer);
      console.log('DMViewer: pdfViewer:', this.pdfViewer);
      console.log('DMViewer: imageViewer:', this.imageViewer);
      
      if (this.currentViewer === 'pdf' && this.pdfViewer) {
        console.log('DMViewer: Calling PDF zoomIn');
        this.pdfViewer.zoomIn();
      } else if (this.currentViewer === 'image' && this.imageViewer) {
        console.log('DMViewer: Calling Image zoomIn');
        this.imageViewer.zoomIn();
      } else {
        console.log('DMViewer: No viewer available for zoomIn');
      }
    },
    
    zoomOut() {
      console.log('DMViewer: zoomOut called');
      console.log('DMViewer: currentViewer:', this.currentViewer);
      console.log('DMViewer: pdfViewer:', this.pdfViewer);
      console.log('DMViewer: imageViewer:', this.imageViewer);
      
      if (this.currentViewer === 'pdf' && this.pdfViewer) {
        console.log('DMViewer: Calling PDF zoomOut');
        this.pdfViewer.zoomOut();
      } else if (this.currentViewer === 'image' && this.imageViewer) {
        console.log('DMViewer: Calling Image zoomOut');
        this.imageViewer.zoomOut();
      } else {
        console.log('DMViewer: No viewer available for zoomOut');
      }
    },
    
    resetZoom() {
      console.log('DMViewer: resetZoom called');
      console.log('DMViewer: currentViewer:', this.currentViewer);
      console.log('DMViewer: pdfViewer:', this.pdfViewer);
      console.log('DMViewer: imageViewer:', this.imageViewer);
      
      if (this.currentViewer === 'pdf' && this.pdfViewer) {
        console.log('DMViewer: Calling PDF resetZoom');
        this.pdfViewer.resetZoom();
      } else if (this.currentViewer === 'image' && this.imageViewer) {
        console.log('DMViewer: Calling Image resetZoom');
        this.imageViewer.resetZoom();
      } else {
        console.log('DMViewer: No viewer available for resetZoom');
      }
    },
    
    // Public methods for external access
    loadFile(file) {
      console.log('DMViewer: loadFile called with:', file ? file.name : 'null');
      this.currentFile = file;
      this.currentSrc = null;
      this.currentBuffer = null;
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    
    loadSrc(src) {
      console.log('DMViewer: loadSrc called with:', src);
      this.currentSrc = src;
      this.currentFile = null;
      this.currentBuffer = null;
      this.destroyCurrentViewer();
      this.loadDocument();
    },
    
    // Image controls
    rotate() {
      if (this.imageViewer) {
        this.imageViewer.rotate();
      }
    },
    
    // Excel controls
    switchSheet(event) {
      if (this.excelViewer) {
        this.excelViewer.switchSheet(event.target.value);
      }
    },
    
    exportToCSV() {
      if (this.excelViewer) {
        this.excelViewer.exportToCSV();
      }
    },
    
    exportToJSON() {
      if (this.excelViewer) {
        this.excelViewer.exportToJSON();
      }
    },
    
    // Common controls
    download() {
      if (this.imageViewer) {
        this.imageViewer.download();
      } else if (this.file) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(this.file);
        link.download = this.file.name;
        link.click();
      } else if (this.src) {
        const link = document.createElement('a');
        link.href = this.src;
        link.download = this.src.split('/').pop();
        link.click();
      }
    },
    
    print() {
      console.log('DMViewer: print called');
      
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      
      if (!printWindow) {
        alert('Pop-up engelleyici nedeniyle yazdırma penceresi açılamadı. Lütfen pop-up engelleyiciyi devre dışı bırakın.');
        return;
      }
      
      let printContent = '';
      
      if (this.currentViewer === 'pdf' && this.pdfViewer) {
        // PDF için canvas'ları yazdır
        const canvases = this.$refs.contentArea.querySelectorAll('canvas');
        canvases.forEach(canvas => {
          printContent += `<div style="page-break-after: always; text-align: center;">`;
          printContent += `<img src="${canvas.toDataURL()}" style="max-width: 100%; height: auto;" />`;
          printContent += `</div>`;
        });
      } else if (this.currentViewer === 'image' && this.imageViewer) {
        // Resim için
        const image = this.$refs.contentArea.querySelector('.dm-image');
        if (image) {
          printContent = `<div style="text-align: center;"><img src="${image.src}" style="max-width: 100%; height: auto;" /></div>`;
        }
      } else if (this.currentViewer === 'word' && this.wordViewer) {
        // Word için
        const wordContent = this.$refs.contentArea.querySelector('.dm-word-content');
        if (wordContent) {
          printContent = wordContent.innerHTML;
        }
      } else if (this.currentViewer === 'excel' && this.excelViewer) {
        // Excel için tablo
        const table = this.$refs.contentArea.querySelector('.dm-excel-table');
        if (table) {
          printContent = table.outerHTML;
        }
      } else {
        // Fallback: tüm içeriği yazdır
        printContent = this.$refs.contentArea.innerHTML;
      }
      
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Yazdır - ${this.title}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #333;
            }
            @media print {
              body { margin: 0; }
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              margin: 10px 0;
            }
            th, td { 
              border: 1px solid #ddd; 
              padding: 8px; 
              text-align: left; 
            }
            th { 
              background-color: #f2f2f2; 
              font-weight: bold; 
            }
            img { 
              max-width: 100%; 
              height: auto; 
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
        </html>
      `);
      
      printWindow.document.close();
      
      // Yazdırma penceresini aç
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    },
    
    fullscreen() {
      if (!this.isFullscreen) {
        this.enterFullscreen();
      } else {
        this.exitFullscreen();
      }
    },
    
    enterFullscreen() {
      const element = this.$el;
      if (element.requestFullscreen) {
        element.requestFullscreen();
      } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
      }
      this.isFullscreen = true;
    },
    
    exitFullscreen() {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
      this.isFullscreen = false;
    },
    
    showEmptyState() {
      this.$refs.contentArea.innerHTML = `
        <div class="dm-viewer-error">
          <div class="dm-viewer-error-icon">📁</div>
          <div class="dm-viewer-error-message">Dosya seçilmedi</div>
          <div class="dm-viewer-error-details">Görüntülenecek bir dosya yükleyin</div>
        </div>
      `;
    },
    
    showUnsupportedFormat() {
      this.$refs.contentArea.innerHTML = `
        <div class="dm-viewer-error">
          <div class="dm-viewer-error-icon">❌</div>
          <div class="dm-viewer-error-message">Desteklenmeyen format</div>
          <div class="dm-viewer-error-details">Bu dosya formatı desteklenmiyor</div>
        </div>
      `;
    },
    
    fileToArrayBuffer(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Dosya okunamadı'));
        reader.readAsArrayBuffer(file);
      });
    },
    
    destroyCurrentViewer() {
      // Clear the content area first
      if (this.$refs.contentArea) {
        this.$refs.contentArea.innerHTML = '';
      }
      
      // Destroy the current viewer based on type
      switch (this.currentViewer) {
        case 'pdf':
          if (this.pdfViewer) this.pdfViewer.destroy();
          break;
        case 'image':
          if (this.imageViewer) this.imageViewer.destroy();
          break;
        case 'word':
          if (this.wordViewer) this.wordViewer.destroy();
          break;
        case 'excel':
          if (this.excelViewer) this.excelViewer.destroy();
          break;
      }
      
      this.currentViewer = null;
    },
    
    destroyViewers() {
      if (this.pdfViewer) this.pdfViewer.destroy();
      if (this.imageViewer) this.imageViewer.destroy();
      if (this.wordViewer) this.wordViewer.destroy();
      if (this.excelViewer) this.excelViewer.destroy();
    }
  }
};
</script>

<style scoped>
.dm-viewer-page-info {
  padding: 6px 12px;
  font-size: 14px;
  color: #666;
  background: #f8f9fa;
  border-radius: 4px;
  margin: 0 4px;
}

.dm-viewer-controls select {
  background: #6c757d;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.dm-viewer-controls select:hover {
  background: #545b62;
}
</style>
