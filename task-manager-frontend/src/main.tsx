import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import '@/i18n';
import '@/styles/global.css';
import App from './App';
import { ToastProvider, ThemeProvider, ConfirmProvider } from '@/components';

const rootElement: HTMLElement | null = document.getElementById('root');

if (rootElement === null) {
  throw new Error('Root element not found. Make sure there is a <div id="root"></div> in your HTML.');
}

const root: Root = createRoot(rootElement);

root.render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <ConfirmProvider>
          <App />
        </ConfirmProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
