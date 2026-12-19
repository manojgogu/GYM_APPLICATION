import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { FitnessAuthProvider } from '@/context/FitnessAuthContext';
import { FitnessDataProvider } from '@/context/FitnessDataContext';
import { FitnessToastProvider } from '@/context/FitnessToastContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <FitnessAuthProvider>
          <FitnessToastProvider>
            <FitnessDataProvider>
              <App />
            </FitnessDataProvider>
          </FitnessToastProvider>
        </FitnessAuthProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
);
