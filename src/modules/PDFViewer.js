import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker'ını ayarla
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

class PDFViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      scale: 1.5,
      ...options
    };
    this.pdfDoc = null;
    this.currentPage = 1;
    this.totalPages = 0;
    this.isLoading = false;
  }

  async loadPDF(url) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      const loadingTask = pdfjsLib.getDocument(url);
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages;
      this.currentPage = 1;
      
      this.render();
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('PDF yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadPDFFromBuffer(buffer) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages;
      this.currentPage = 1;
      
      this.render();
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('PDF yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async render() {
    if (!this.pdfDoc) return;

    this.container.innerHTML = '<div class="dm-pdf-viewer"></div>';
    const pdfViewer = this.container.querySelector('.dm-pdf-viewer');

    // Tüm sayfaları render et
    for (let pageNum = 1; pageNum <= this.totalPages; pageNum++) {
      const page = await this.pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: this.options.scale });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      canvas.className = 'dm-pdf-canvas';
      
      const pageDiv = document.createElement('div');
      pageDiv.className = 'dm-pdf-page';
      pageDiv.setAttribute('data-page', pageNum);
      pageDiv.appendChild(canvas);
      pdfViewer.appendChild(pageDiv);

      // Sayfayı render et
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
    }

    // Scroll listener ekle
    this.addScrollListener();
  }

  addScrollListener() {
    const pdfViewer = this.container.querySelector('.dm-pdf-viewer');
    if (!pdfViewer) return;

    let scrollTimeout;
    pdfViewer.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.updateCurrentPage();
      }, 100);
    });
  }

  updateCurrentPage() {
    const pdfViewer = this.container.querySelector('.dm-pdf-viewer');
    if (!pdfViewer) return;

    const pages = pdfViewer.querySelectorAll('.dm-pdf-page');
    const scrollTop = pdfViewer.scrollTop;
    const containerHeight = pdfViewer.clientHeight;

    let currentPage = 1;
    let minDistance = Infinity;

    pages.forEach((page, index) => {
      const pageTop = page.offsetTop;
      const pageHeight = page.offsetHeight;
      const pageCenter = pageTop + pageHeight / 2;
      const viewportCenter = scrollTop + containerHeight / 2;
      
      const distance = Math.abs(pageCenter - viewportCenter);
      
      if (distance < minDistance) {
        minDistance = distance;
        currentPage = index + 1;
      }
    });

    if (currentPage !== this.currentPage) {
      this.currentPage = currentPage;
      console.log('Current page updated to:', currentPage);
      
      // Vue component'e sayfa değişikliğini bildir
      this.onPageChange && this.onPageChange(currentPage);
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.scrollToPage(this.currentPage);
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.scrollToPage(this.currentPage);
    }
  }

  goToPage(pageNumber) {
    if (pageNumber >= 1 && pageNumber <= this.totalPages) {
      this.currentPage = pageNumber;
      this.scrollToPage(this.currentPage);
    }
  }

  scrollToPage(pageNumber) {
    const pages = this.container.querySelectorAll('.dm-pdf-page');
    if (pages[pageNumber - 1]) {
      pages[pageNumber - 1].scrollIntoView({ behavior: 'smooth' });
    }
  }

  zoomIn() {
    this.options.scale = Math.min(this.options.scale * 1.2, 3);
    this.render();
  }

  zoomOut() {
    this.options.scale = Math.max(this.options.scale / 1.2, 0.5);
    this.render();
  }

  resetZoom() {
    this.options.scale = 1.5;
    this.render();
  }

  showLoading() {
    this.container.innerHTML = `
      <div class="dm-viewer-loading">
        <div>PDF yükleniyor...</div>
      </div>
    `;
  }

  showError(title, message) {
    this.container.innerHTML = `
      <div class="dm-viewer-error">
        <div class="dm-viewer-error-icon">📄</div>
        <div class="dm-viewer-error-message">${title}</div>
        <div class="dm-viewer-error-details">${message}</div>
      </div>
    `;
  }

  destroy() {
    if (this.pdfDoc) {
      this.pdfDoc.destroy();
      this.pdfDoc = null;
    }
    this.currentPage = 1;
    this.totalPages = 0;
    this.isLoading = false;
    this.container.innerHTML = '';
  }
}

export default PDFViewer;
