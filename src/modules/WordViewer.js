import mammoth from 'mammoth';

class WordViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      styleMap: [
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Heading 4'] => h4:fresh",
        "p[style-name='Heading 5'] => h5:fresh",
        "p[style-name='Heading 6'] => h6:fresh",
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh"
      ],
      ...options
    };
    this.isLoading = false;
  }

  async loadWord(url) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      await this.renderWord(arrayBuffer);
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('Word dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadWordFromFile(file) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      // Dosya formatını kontrol et
      if (!this.isValidWordFile(file)) {
        throw new Error('Geçersiz dosya formatı. Lütfen .docx veya .doc dosyası seçin.');
      }
      
      const arrayBuffer = await this.fileToArrayBuffer(file);
      await this.renderWord(arrayBuffer);
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('Word dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadWordFromBuffer(buffer) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      await this.renderWord(buffer);
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('Word dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async renderWord(arrayBuffer) {
    try {
      // ArrayBuffer'ın geçerli olup olmadığını kontrol et
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('Dosya boş veya okunamadı');
      }

      const result = await mammoth.convertToHtml(
        { arrayBuffer: arrayBuffer },
        { styleMap: this.options.styleMap }
      );
      
      // Sonuç kontrolü
      if (!result || !result.value) {
        throw new Error('Word dosyası içeriği boş veya işlenemedi');
      }
      
      this.container.innerHTML = `
        <div class="dm-word-viewer">
          <div class="dm-word-content">
            ${result.value}
          </div>
        </div>
      `;

      // Eğer uyarılar varsa göster
      if (result.messages && result.messages.length > 0) {
        console.warn('Word conversion warnings:', result.messages);
      }
    } catch (error) {
      // Daha spesifik hata mesajları
      if (error.message.includes('Could not find the body element')) {
        throw new Error('Geçersiz Word dosyası formatı. Dosyanın bozuk olmadığından emin olun.');
      } else if (error.message.includes('Invalid file format')) {
        throw new Error('Dosya formatı desteklenmiyor. Lütfen .docx dosyası kullanın.');
      } else {
        throw new Error(`Word dosyası işlenirken hata: ${error.message}`);
      }
    }
  }

  isValidWordFile(file) {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/vnd.ms-word' // .doc (alternatif)
    ];
    
    const validExtensions = ['.docx', '.doc'];
    const fileName = file.name.toLowerCase();
    
    // MIME type kontrolü
    if (validTypes.includes(file.type)) {
      return true;
    }
    
    // Dosya uzantısı kontrolü
    if (validExtensions.some(ext => fileName.endsWith(ext))) {
      return true;
    }
    
    return false;
  }

  fileToArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Dosya okunamadı'));
      reader.readAsArrayBuffer(file);
    });
  }

  getText() {
    const content = this.container.querySelector('.dm-word-content');
    return content ? content.textContent : '';
  }

  getHTML() {
    const content = this.container.querySelector('.dm-word-content');
    return content ? content.innerHTML : '';
  }

  print() {
    const content = this.container.querySelector('.dm-word-content');
    if (content) {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Word Document</title>
            <style>
              body { font-family: 'Times New Roman', serif; line-height: 1.6; margin: 20px; }
              h1, h2, h3, h4, h5, h6 { margin-top: 20px; margin-bottom: 10px; }
              p { margin-bottom: 10px; }
              table { border-collapse: collapse; width: 100%; margin: 10px 0; }
              table, th, td { border: 1px solid #ddd; }
              th, td { padding: 8px; text-align: left; }
            </style>
          </head>
          <body>
            ${content.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  }

  showLoading() {
    this.container.innerHTML = `
      <div class="dm-viewer-loading">
        <div>Word dosyası yükleniyor...</div>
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
    this.container.innerHTML = '';
  }
}

export default WordViewer;
