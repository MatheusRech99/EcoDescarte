import { createApp } from 'vue';
import App from './App.vue';
import revelar from './directives/revelar.js';
import './style.css';

createApp(App).directive('revelar', revelar).mount('#app');
