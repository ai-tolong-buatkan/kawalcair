import { useCallback, useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'kawalcair-theme';

function readStoredDarkMode(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'dark') {
            return true;
        }
        if (stored === 'light') {
            return false;
        }
    } catch {
        // Ignore storage restrictions
    }

    return document.documentElement.classList.contains('dark');
}

function syncDocumentTheme(isDark: boolean): void {
    if (typeof document === 'undefined') {
        return;
    }

    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.classList.toggle('light', !isDark);

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
        colorSchemeMeta.setAttribute('content', isDark ? 'dark' : 'light');
    }
}

export function useTheme() {
    const [isDark, setIsDark] = useState<boolean>(readStoredDarkMode);

    useEffect(() => {
        syncDocumentTheme(isDark);
    }, [isDark]);

    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY) {
                setIsDark(event.newValue === 'dark');
            }
        };

        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const toggleTheme = useCallback(() => {
        setIsDark((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
            } catch {
                // Ignore storage restrictions
            }
            return next;
        });
    }, []);

    return { isDark, toggleTheme };
}
