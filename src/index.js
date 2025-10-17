import Vue from 'vue';
import DMViewer from './components/DMViewer.vue';
import './styles/dmviewer.css';

// Vue component'ini global olarak kaydet
Vue.component('dm-viewer', DMViewer);

// Ana kütüphane objesi
const DMViewerLibrary = {
  install(Vue, options = {}) {
    Vue.component('dm-viewer', DMViewer);
  }
};

// Auto-install eğer Vue global olarak mevcutsa
if (typeof window !== 'undefined' && window.Vue) {
  window.Vue.use(DMViewerLibrary);
}

export default DMViewerLibrary;
export { DMViewer };
