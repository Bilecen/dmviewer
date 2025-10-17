class ImageViewer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      fitToContainer: true,
      showControls: true,
      ...options
    };
    this.currentImage = null;
    this.isLoading = false;
    this.isZoomed = false; // Zoom durumunu takip et
  }

  async loadImage(url) {
    try {
      console.log('ImageViewer: Loading image from URL:', url);
      this.isLoading = true;
      this.isZoomed = false; // Reset zoom state
      this.showLoading();
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      return new Promise((resolve, reject) => {
        img.onload = () => {
          console.log('ImageViewer: Image loaded successfully:', img.width, 'x', img.height);
          this.currentImage = img;
          this.render();
          this.isLoading = false;
          resolve(img);
        };
        
        img.onerror = (error) => {
          console.error('ImageViewer: Image load error:', error);
          this.isLoading = false;
          this.showError('Resim yüklenirken hata oluştu', 'Dosya bulunamadı veya desteklenmeyen format');
          reject(error);
        };
        
        console.log('ImageViewer: Setting image src:', url);
        img.src = url;
      });
    } catch (error) {
      console.error('ImageViewer: Exception during image load:', error);
      this.isLoading = false;
      this.showError('Resim yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  async loadImageFromFile(file) {
    try {
      console.log('ImageViewer: Loading image from file:', file.name, file.type);
      this.isLoading = true;
      this.isZoomed = false; // Reset zoom state
      this.showLoading();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
          console.log('ImageViewer: FileReader loaded, creating image');
          const img = new Image();
          img.onload = () => {
            console.log('ImageViewer: Image from file loaded successfully:', img.width, 'x', img.height);
            this.currentImage = img;
            this.render();
            this.isLoading = false;
            resolve(img);
          };
          
          img.onerror = (error) => {
            console.error('ImageViewer: Image from file load error:', error);
            this.isLoading = false;
            this.showError('Resim yüklenirken hata oluştu', 'Geçersiz resim dosyası');
            reject(error);
          };
          
          img.src = e.target.result;
        };
        
        reader.onerror = (error) => {
          console.error('ImageViewer: FileReader error:', error);
          this.isLoading = false;
          this.showError('Resim yüklenirken hata oluştu', 'Dosya okunamadı');
          reject(error);
        };
        
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('ImageViewer: Exception during file load:', error);
      this.isLoading = false;
      this.showError('Resim yüklenirken hata oluştu', error.message);
      throw error;
    }
  }

  render() {
    if (!this.currentImage) {
      console.log('ImageViewer: No current image to render');
      return;
    }

    console.log('ImageViewer: Rendering image:', this.currentImage.src);
    this.container.innerHTML = `
      <div class="dm-image-viewer">
        <div class="dm-image-container">
          <img class="dm-image" src="${this.currentImage.src}" alt="Document Image">
        </div>
      </div>
    `;

    // Resim yüklendikten sonra boyutlandır
    const image = this.container.querySelector('.dm-image');
    if (image) {
      console.log('ImageViewer: Image element created, setting up handlers');
      image.onload = () => {
        console.log('ImageViewer: Image onload triggered');
        if (this.options.fitToContainer && !this.isZoomed) {
          this.fitImageToContainer();
        }
      };
      
      // Eğer resim zaten yüklenmişse
      if (image.complete) {
        console.log('ImageViewer: Image already complete, fitting to container');
        if (this.options.fitToContainer && !this.isZoomed) {
          this.fitImageToContainer();
        }
      }
    } else {
      console.error('ImageViewer: Could not find image element after render');
    }
  }

  fitImageToContainer() {
    const imageViewer = this.container.querySelector('.dm-image-viewer');
    const image = this.container.querySelector('.dm-image');
    
    console.log('ImageViewer: fitImageToContainer called');
    console.log('ImageViewer: imageViewer:', imageViewer);
    console.log('ImageViewer: image:', image);
    console.log('ImageViewer: currentImage:', this.currentImage);
    
    if (!imageViewer || !image || !this.currentImage) {
      console.log('ImageViewer: Missing elements, returning');
      return;
    }

    const containerWidth = imageViewer.clientWidth;
    const containerHeight = imageViewer.clientHeight;
    const imageWidth = this.currentImage.naturalWidth;
    const imageHeight = this.currentImage.naturalHeight;

    console.log('ImageViewer: Container size:', containerWidth, 'x', containerHeight);
    console.log('ImageViewer: Image size:', imageWidth, 'x', imageHeight);

    if (imageWidth === 0 || imageHeight === 0) {
      console.log('ImageViewer: Image not loaded yet, returning');
      return;
    }

    // Aspect ratio'yu koruyarak boyutlandır
    const scaleX = containerWidth / imageWidth;
    const scaleY = containerHeight / imageHeight;
    const scale = Math.min(scaleX, scaleY, 1); // 1'den büyük olmasın

    const newWidth = imageWidth * scale;
    const newHeight = imageHeight * scale;

    console.log('ImageViewer: Calculated size:', newWidth, 'x', newHeight);

    image.style.width = `${newWidth}px`;
    image.style.height = `${newHeight}px`;
    image.style.maxWidth = '100%';
    image.style.maxHeight = '100%';
    image.style.objectFit = 'contain';
    
    console.log('ImageViewer: Image styles applied');
  }

  zoomIn() {
    console.log('ImageViewer: zoomIn called');
    const image = this.container.querySelector('.dm-image');
    console.log('ImageViewer: image element:', image);
    
    if (image) {
      this.isZoomed = true;
      this.options.fitToContainer = false;
      
      const currentWidth = parseFloat(image.style.width) || image.naturalWidth;
      const newWidth = currentWidth * 1.2;
      
      console.log('ImageViewer: Current width:', currentWidth);
      console.log('ImageViewer: New width:', newWidth);
      
      image.style.width = `${newWidth}px`;
      image.style.height = 'auto';
      
      console.log('ImageViewer: Zoom in applied:', currentWidth, '->', newWidth);
    } else {
      console.error('ImageViewer: No image element found for zoom in');
    }
  }

  zoomOut() {
    console.log('ImageViewer: zoomOut called');
    const image = this.container.querySelector('.dm-image');
    console.log('ImageViewer: image element:', image);
    
    if (image) {
      this.isZoomed = true;
      this.options.fitToContainer = false;
      
      const currentWidth = parseFloat(image.style.width) || image.naturalWidth;
      const newWidth = currentWidth / 1.2;
      
      console.log('ImageViewer: Current width:', currentWidth);
      console.log('ImageViewer: New width:', newWidth);
      
      image.style.width = `${newWidth}px`;
      image.style.height = 'auto';
      
      console.log('ImageViewer: Zoom out applied:', currentWidth, '->', newWidth);
    } else {
      console.error('ImageViewer: No image element found for zoom out');
    }
  }

  resetZoom() {
    console.log('ImageViewer: resetZoom called');
    // Reset zoom'da fitToContainer'ı tekrar aktif et
    this.isZoomed = false;
    this.options.fitToContainer = true;
    
    console.log('ImageViewer: isZoomed:', this.isZoomed);
    console.log('ImageViewer: fitToContainer:', this.options.fitToContainer);
    
    if (this.options.fitToContainer) {
      console.log('ImageViewer: Calling fitImageToContainer');
      this.fitImageToContainer();
    } else {
      const image = this.container.querySelector('.dm-image');
      if (image) {
        image.style.width = 'auto';
        image.style.height = 'auto';
        console.log('ImageViewer: Reset to auto size');
      }
    }
    
    console.log('ImageViewer: Reset zoom completed');
  }

  rotate() {
    const image = this.container.querySelector('.dm-image');
    if (image) {
      const currentRotation = this.getCurrentRotation(image);
      const newRotation = (currentRotation + 90) % 360;
      image.style.transform = `rotate(${newRotation}deg)`;
    }
  }

  getCurrentRotation(element) {
    const transform = element.style.transform;
    const match = transform.match(/rotate\((\d+)deg\)/);
    return match ? parseInt(match[1]) : 0;
  }

  download() {
    if (this.currentImage) {
      const link = document.createElement('a');
      link.href = this.currentImage.src;
      link.download = 'image';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  showLoading() {
    this.container.innerHTML = `
      <div class="dm-viewer-loading">
        <div>Resim yükleniyor...</div>
      </div>
    `;
  }

  showError(title, message) {
    this.container.innerHTML = `
      <div class="dm-viewer-error">
        <div class="dm-viewer-error-icon">🖼️</div>
        <div class="dm-viewer-error-message">${title}</div>
        <div class="dm-viewer-error-details">${message}</div>
      </div>
    `;
  }

  destroy() {
    this.currentImage = null;
    this.isLoading = false;
    this.container.innerHTML = '';
  }
}

export default ImageViewer;
