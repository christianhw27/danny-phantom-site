import { createApp } from 'vue';
import { inject } from '@vercel/analytics';
import App from './App.vue';
import router from './router';
import { vP5Reveal } from './directives/p5Reveal';
import './style.css';

if (import.meta.env.PROD) {
  inject();
}

const app = createApp(App);
app.directive('p5-reveal', vP5Reveal);
app.use(router);
app.mount('#app');
