import * as XLSX from 'xlsx';

class ExcelViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      showHeaders: true,
      showGridlines: true,
      ...options
    };
    this.workbook = null;
    this.currentSheet = null;
    this.isLoading = false;
  }

  async loadExcel(url) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      await this.renderExcel(arrayBuffer);
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('Excel dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadExcelFromFile(file) {
    try {
      console.log('ExcelViewer: Loading Excel file:', file.name, file.type, file.size);
      this.isLoading = true;
      this.showLoading();
      
      // Dosya formatını kontrol et
      if (!this.isValidExcelFile(file)) {
        console.error('ExcelViewer: Invalid file format:', file.type, file.name);
        throw new Error('Geçersiz dosya formatı. Lütfen .xlsx veya .xls dosyası seçin.');
      }
      
      console.log('ExcelViewer: File format is valid, reading file...');
      const arrayBuffer = await this.fileToArrayBuffer(file);
      console.log('ExcelViewer: File read successfully, arrayBuffer size:', arrayBuffer.byteLength);
      await this.renderExcel(arrayBuffer);
      this.isLoading = false;
      console.log('ExcelViewer: Excel file loaded successfully');
    } catch (error) {
      console.error('ExcelViewer: Error loading Excel file:', error);
      this.isLoading = false;
      this.showError('Excel dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadExcelFromBuffer(buffer) {
    try {
      this.isLoading = true;
      this.showLoading();
      
      await this.renderExcel(buffer);
      this.isLoading = false;
    } catch (error) {
      this.isLoading = false;
      this.showError('Excel dosyası yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async renderExcel(arrayBuffer) {
    try {
      console.log('ExcelViewer: renderExcel called with arrayBuffer size:', arrayBuffer.byteLength);
      
      // ArrayBuffer'ın geçerli olup olmadığını kontrol et
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('Dosya boş veya okunamadı');
      }

      console.log('ExcelViewer: Reading Excel file with XLSX...');
      this.workbook = XLSX.read(arrayBuffer, { type: 'array' });
      console.log('ExcelViewer: Workbook read successfully:', this.workbook);
      
      const sheetNames = this.workbook.SheetNames;
      console.log('ExcelViewer: Sheet names:', sheetNames);
      
      if (sheetNames.length === 0) {
        throw new Error('Excel dosyasında sayfa bulunamadı');
      }

      // İlk sayfayı varsayılan olarak göster
      this.currentSheet = sheetNames[0];
      console.log('ExcelViewer: Rendering sheet:', this.currentSheet);
      this.renderSheet(this.currentSheet);
      console.log('ExcelViewer: Sheet rendered successfully');
      
    } catch (error) {
      console.error('ExcelViewer: Error in renderExcel:', error);
      // Daha spesifik hata mesajları
      if (error.message.includes('Unsupported file')) {
        throw new Error('Desteklenmeyen dosya formatı. Lütfen .xlsx veya .xls dosyası kullanın.');
      } else if (error.message.includes('Cannot read')) {
        throw new Error('Dosya okunamadı. Dosyanın bozuk olmadığından emin olun.');
      } else {
        throw new Error(`Excel dosyası işlenirken hata: ${error.message}`);
      }
    }
  }

  renderSheet(sheetName) {
    if (!this.workbook || !this.workbook.Sheets[sheetName]) {
      this.showError('Sayfa bulunamadı', 'Seçilen sayfa mevcut değil');
      return;
    }

    const worksheet = this.workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { 
      header: 1, 
      defval: '',
      raw: false 
    });

    if (jsonData.length === 0) {
      this.container.innerHTML = `
        <div class="dm-excel-viewer">
          <div class="dm-viewer-error">
            <div class="dm-viewer-error-icon">📊</div>
            <div class="dm-viewer-error-message">Boş sayfa</div>
            <div class="dm-viewer-error-details">Bu sayfa boş görünüyor</div>
          </div>
        </div>
      `;
      return;
    }

    // Tablo oluştur
    let tableHTML = '<table class="dm-excel-table">';
    
    jsonData.forEach((row, rowIndex) => {
      tableHTML += '<tr>';
      
      row.forEach((cell, cellIndex) => {
        const cellValue = cell === null || cell === undefined ? '' : String(cell);
        const isHeader = this.options.showHeaders && rowIndex === 0;
        const tag = isHeader ? 'th' : 'td';
        
        tableHTML += `<${tag}>${this.escapeHtml(cellValue)}</${tag}>`;
      });
      
      tableHTML += '</tr>';
    });
    
    tableHTML += '</table>';

    this.container.innerHTML = `
      <div class="dm-excel-viewer">
        ${tableHTML}
      </div>
    `;
  }

  switchSheet(sheetName) {
    if (this.workbook && this.workbook.Sheets[sheetName]) {
      this.currentSheet = sheetName;
      this.renderSheet(sheetName);
    }
  }

  getSheetNames() {
    return this.workbook ? this.workbook.SheetNames : [];
  }

  getCurrentSheet() {
    return this.currentSheet;
  }

  getSheetData(sheetName = null) {
    const targetSheet = sheetName || this.currentSheet;
    if (!this.workbook || !this.workbook.Sheets[targetSheet]) {
      return [];
    }

    const worksheet = this.workbook.Sheets[targetSheet];
    return XLSX.utils.sheet_to_json(worksheet, { 
      header: 1, 
      defval: '',
      raw: false 
    });
  }

  exportToCSV(sheetName = null) {
    const targetSheet = sheetName || this.currentSheet;
    if (!this.workbook || !this.workbook.Sheets[targetSheet]) {
      return;
    }

    const worksheet = this.workbook.Sheets[targetSheet];
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${targetSheet}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportToJSON(sheetName = null) {
    const targetSheet = sheetName || this.currentSheet;
    if (!this.workbook || !this.workbook.Sheets[targetSheet]) {
      return;
    }

    const worksheet = this.workbook.Sheets[targetSheet];
    const json = XLSX.utils.sheet_to_json(worksheet);
    
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${targetSheet}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  isValidExcelFile(file) {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/vnd.ms-excel.sheet.macroEnabled.12' // .xlsm
    ];
    
    const validExtensions = ['.xlsx', '.xls', '.xlsm'];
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

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showLoading() {
    this.container.innerHTML = `
      <div class="dm-viewer-loading">
        <div>Excel dosyası yükleniyor...</div>
      </div>
    `;
  }

  showError(title, message) {
    this.container.innerHTML = `
      <div class="dm-viewer-error">
        <div class="dm-viewer-error-icon">📊</div>
        <div class="dm-viewer-error-message">${title}</div>
        <div class="dm-viewer-error-details">${message}</div>
      </div>
    `;
  }

  destroy() {
    this.workbook = null;
    this.currentSheet = null;
    this.container.innerHTML = '';
  }
}

export default ExcelViewer;
