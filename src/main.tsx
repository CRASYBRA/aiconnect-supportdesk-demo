import '@fontsource-variable/manrope';
import '@tensorpass/aiconnect-react/styles.css';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { client } from './ai/client.ts';
import { failureMessages, moduleMessages, pickerMessages, webMessages } from './ai/messages.pt-BR.ts';
import { App } from './App.tsx';
import './styles/theme.css';
import './styles/base.css';
import './styles/sections.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The SDK has no Portuguese locale: "en" is the base and the four sets replace every text of it. */}
    <AiConnectProvider
      client={client}
      locale="en"
      messages={pickerMessages}
      moduleMessages={moduleMessages}
      webMessages={webMessages}
      failureMessages={failureMessages}
    >
      <App />
    </AiConnectProvider>
  </StrictMode>,
);
