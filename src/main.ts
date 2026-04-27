import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

console.log('Bootstrap starting...');

bootstrapApplication(App, appConfig)
  .then(() => console.log('Angular bootstrapped successfully'))
  .catch((err) => {
    console.error('Bootstrap error:', err);
    document.body.innerHTML = `<div style="color: white; padding: 20px;">Error: ${err.message}</div>`;
  });
