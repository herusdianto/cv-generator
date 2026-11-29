import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Self-hosted CV fonts. Each file is only downloaded when a CV actually uses that font.
import '@fontsource-variable/inter';
import '@fontsource-variable/roboto';
import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/lora';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';
import './index.css';
import './styles/print.css';
import App from './App';
import { useApplyUiSettings } from './UiControls';
import { UpdatePrompt } from './UpdatePrompt';

function Root() {
  useApplyUiSettings();
  return (
    <>
      <App />
      <UpdatePrompt />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
