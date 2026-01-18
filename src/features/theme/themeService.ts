// Theme Service for managing app colors and dark mode

export interface ThemeColors {
    background: string;
    text: string;
    primary: string;
    secondary: string;
}

export interface PresetTheme {
    name: string;
    colors: ThemeColors;
}

export const presetThemes: PresetTheme[] = [
    {
        name: 'Default Light',
        colors: {
            background: '#ffffff',
            text: '#1f2937',
            primary: '#3b82f6',
            secondary: '#6b7280'
        }
    },
    {
        name: 'Ocean Blue',
        colors: {
            background: '#f0f9ff',
            text: '#0c4a6e',
            primary: '#0284c7',
            secondary: '#0ea5e9'
        }
    },
    {
        name: 'Forest Green',
        colors: {
            background: '#f0fdf4',
            text: '#14532d',
            primary: '#16a34a',
            secondary: '#22c55e'
        }
    },
    {
        name: 'Sunset Orange',
        colors: {
            background: '#fff7ed',
            text: '#7c2d12',
            primary: '#ea580c',
            secondary: '#fb923c'
        }
    },
    {
        name: 'Purple Dream',
        colors: {
            background: '#faf5ff',
            text: '#581c87',
            primary: '#9333ea',
            secondary: '#a855f7'
        }
    },
    {
        name: 'Dark Mode',
        colors: {
            background: '#1f2937',
            text: '#f9fafb',
            primary: '#3b82f6',
            secondary: '#6b7280'
        }
    }
];

export const ThemeService = {
    // Apply theme colors to CSS variables
    applyTheme: (colors: ThemeColors) => {
        const root = document.documentElement;

        // Don't override if dark mode is active - dark mode has priority
        const isDark = root.classList.contains('dark');
        if (!isDark) {
            root.style.setProperty('--color-background', colors.background);
            root.style.setProperty('--color-text', colors.text);
            root.style.setProperty('--color-primary', colors.primary);
            root.style.setProperty('--color-secondary', colors.secondary);

            console.log('Theme applied:', colors);
        } else {
            console.log('Dark mode active, skipping theme application');
        }

        // Save to localStorage
        localStorage.setItem('themeColors', JSON.stringify(colors));
    },

    // Get current theme colors
    getCurrentTheme: (): ThemeColors => {
        const saved = localStorage.getItem('themeColors');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Error parsing saved theme:', e);
            }
        }
        return presetThemes[0].colors; // Default
    },

    // Load theme on app start
    loadTheme: () => {
        const colors = ThemeService.getCurrentTheme();
        ThemeService.applyTheme(colors);
    },

    // Dark mode toggle
    toggleDarkMode: () => {
        const isDark = localStorage.getItem('darkMode') === 'true';
        const newDarkMode = !isDark;
        localStorage.setItem('darkMode', String(newDarkMode));

        console.log('Dark mode toggled to:', newDarkMode);

        if (newDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        return newDarkMode;
    },

    // Get dark mode status
    isDarkMode: (): boolean => {
        return localStorage.getItem('darkMode') === 'true';
    },

    // Initialize dark mode on load
    initDarkMode: () => {
        const isDark = ThemeService.isDarkMode();
        console.log('Initializing dark mode:', isDark);

        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    // Update favicon with emoji
    updateFavicon: (emoji: string) => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            // Fill background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 64, 64);

            // Draw emoji
            ctx.font = '48px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(emoji, 32, 32);

            // Update favicon
            const link = document.querySelector("link[rel*='icon']") as HTMLLinkElement || document.createElement('link');
            link.type = 'image/x-icon';
            link.rel = 'shortcut icon';
            link.href = canvas.toDataURL();
            document.getElementsByTagName('head')[0].appendChild(link);
        }
    }
};
