import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import App from './App.tsx'
import {ThemeProvider} from './components/themeProvider/ThemeProvider.tsx'
import {FlashProvider} from './components/flash/FlashProvider.tsx'
import {ToastProvider} from './components/toast/Toast.tsx'
import './index.css'
import './styles/demo.css'
import './pages/lab/component-lab.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme="light" stylePreset="gemini-orbital" target="document">
      <FlashProvider>
        <ToastProvider placement="bottom-end">
          <App/>
        </ToastProvider>
      </FlashProvider>
    </ThemeProvider>
  </StrictMode>,
)
