import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { ThemeService } from './features/theme/themeService'

// Initialize theme and dark mode
ThemeService.loadTheme();
ThemeService.initDarkMode();

// Update favicon with app icon
const appIcon = localStorage.getItem('appIcon') || '💬';
ThemeService.updateFavicon(appIcon);

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)
