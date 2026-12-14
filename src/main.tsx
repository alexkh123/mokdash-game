import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { DifficultyProvider } from './context/DifficultyContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <DifficultyProvider>
        <App />
      </DifficultyProvider>
    </LanguageProvider>
  </StrictMode>,
);


