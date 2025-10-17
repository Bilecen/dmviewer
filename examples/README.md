# DMViewer - Düz HTML Entegrasyonu

Bu klasör, DMViewer kütüphanesini düz HTML projelerinde nasıl kullanacağınızı gösteren örnekleri içerir.

## 📁 Dosyalar

- `vanilla-html-example.html` - Tam özellikli HTML örneği
- `dmviewer.css` - DMViewer CSS stilleri
- `README.md` - Bu dosya

## 🚀 Hızlı Başlangıç

### 1. Dosyaları Kopyalayın

```bash
# Projenize bu dosyaları kopyalayın:
cp vanilla-html-example.html your-project/
cp dmviewer.css your-project/assets/css/
cp ../dist/dmviewer.js your-project/assets/js/
```

### 2. HTML'de Kullanın

```html
<!DOCTYPE html>
<html>
<head>
    <!-- Vue.js CDN -->
    <script src="https://unpkg.com/vue@2.6.14/dist/vue.min.js"></script>
    <!-- DMViewer CSS -->
    <link rel="stylesheet" href="assets/css/dmviewer.css">
</head>
<body>
    <div id="app">
        <!-- DMViewer Component -->
        <dm-viewer 
            ref="viewer"
            :width="'100%'"
            :height="'500px'"
            :title="'Doküman Görüntüleyici'"
            @error="onViewerError"
        ></dm-viewer>
        
        <!-- Dosya Yükleme -->
        <input type="file" @change="loadFile" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx">
    </div>

    <!-- DMViewer JavaScript -->
    <script src="assets/js/dmviewer.js"></script>
    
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
                onViewerError(error) {
                    console.error('Viewer Error:', error);
                }
            }
        });
    </script>
</body>
</html>
```

## 📋 Özellikler

- ✅ PDF görüntüleme
- ✅ Resim görüntüleme (JPG, PNG)
- ✅ Word belgesi görüntüleme
- ✅ Excel dosyası görüntüleme
- ✅ Yakınlaştırma/Uzaklaştırma
- ✅ Sayfa değiştirme (PDF)
- ✅ Yazdırma
- ✅ İndirme
- ✅ Tam ekran
- ✅ Mobil uyumlu
- ✅ Modern UI

## 🎯 Kullanım Örnekleri

### Temel Kullanım
```html
<dm-viewer 
    :width="'100%'"
    :height="'500px'"
    :title="'Doküman Görüntüleyici'"
    ref="viewer"
></dm-viewer>
```

### Gelişmiş Kullanım
```html
<dm-viewer 
    :width="'100%'"
    :height="'600px'"
    :title="'PDF Görüntüleyici'"
    :show-download="true"
    :show-print="true"
    :show-fullscreen="true"
    @error="handleError"
    @loaded="handleLoaded"
    ref="viewer"
></dm-viewer>
```

### JavaScript Kontrolü
```javascript
// Dosya yükleme
this.$refs.viewer.loadFile(file);

// URL'den yükleme
this.$refs.viewer.loadSrc('https://example.com/document.pdf');

// Zoom kontrolü
this.$refs.viewer.zoomIn();
this.$refs.viewer.zoomOut();
this.$refs.viewer.resetZoom();

// PDF sayfa kontrolü
this.$refs.viewer.nextPage();
this.$refs.viewer.prevPage();
```

## 📱 Mobil Uyumluluk

DMViewer otomatik olarak mobil cihazlarda:
- Kontrolleri altta gösterir
- Dokunmatik kontrolleri optimize eder
- Responsive tasarım uygular

## 🔧 Konfigürasyon

### Props
- `width`: Genişlik (varsayılan: '100%')
- `height`: Yükseklik (varsayılan: '500px')
- `title`: Başlık (varsayılan: 'Doküman Görüntüleyici')
- `showDownload`: İndir butonu (varsayılan: true)
- `showPrint`: Yazdır butonu (varsayılan: true)
- `showFullscreen`: Tam ekran butonu (varsayılan: true)
- `showHeader`: Header göster/gizle (varsayılan: true)

### Events
- `@error`: Hata durumunda tetiklenir
- `@loaded`: Doküman yüklendiğinde tetiklenir

## 🐛 Sorun Giderme

### Vue Bulunamadı Hatası
```html
<!-- Vue.js CDN'ini yüklediğinizden emin olun -->
<script src="https://unpkg.com/vue@2.6.14/dist/vue.min.js"></script>
```

### DMViewer Bulunamadı Hatası
```html
<!-- DMViewer script'ini Vue'dan sonra yükleyin -->
<script src="assets/js/dmviewer.js"></script>
```

### Dosya Yüklenmiyor
- Dosya formatının desteklendiğinden emin olun
- CORS ayarlarını kontrol edin
- Console'da hata mesajlarını kontrol edin

## 📞 Destek

Herhangi bir sorun yaşarsanız:
1. Console'da hata mesajlarını kontrol edin
2. Dosya formatının desteklendiğinden emin olun
3. Vue.js ve DMViewer'ın doğru yüklendiğini kontrol edin
