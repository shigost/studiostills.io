import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark' | 'auto';
type ResolvedTheme = 'light' | 'dark';

interface UseThemeReturn {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

// Function to determine theme based on time (6AM-6PM = light, 6PM-6AM = dark)
const getTimeBasedTheme = (): ResolvedTheme => {
  const now = new Date();
  const hour = now.getHours();
  
  // Light theme from 6 AM (6) to 6 PM (18)
  // Dark theme from 6 PM (18) to 6 AM (6)
  return (hour >= 6 && hour < 18) ? 'light' : 'dark';
};

// Function to get theme from localStorage or default to 'auto'
const getStoredTheme = (): Theme => {
  if (typeof window === 'undefined') return 'auto';
  
  try {
    const stored = localStorage.getItem('theme') as Theme;
    return stored && ['light', 'dark', 'auto'].includes(stored) ? stored : 'auto';
  } catch {
    return 'auto';
  }
};

// Function to resolve the actual theme to apply
const resolveTheme = (theme: Theme): ResolvedTheme => {
  if (theme === 'auto') {
    return getTimeBasedTheme();
  }
  return theme as ResolvedTheme;
};

// Function to apply theme to document
const applyTheme = (resolvedTheme: ResolvedTheme) => {
  if (typeof document === 'undefined') return;
  
  const root = document.documentElement;
  
  // Remove existing theme classes
  root.classList.remove('light', 'dark');
  
  // Add the resolved theme class
  root.classList.add(resolvedTheme);
  
  // Update meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const backgroundColor = resolvedTheme === 'dark' 
    ? 'oklch(0.145 0 0)' // Dark background color
    : '#ffffff'; // Light background color
    
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', backgroundColor);
  } else {
    // Create meta theme-color if it doesn't exist
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = backgroundColor;
    document.head.appendChild(meta);
  }
};

export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<Theme>('auto');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');

  // Initialize theme on mount
  useEffect(() => {
    const stored = getStoredTheme();
    const resolved = resolveTheme(stored);
    
    setThemeState(stored);
    setResolvedTheme(resolved);
    applyTheme(resolved);
  }, []);

  // Set up automatic theme checking for 'auto' mode
  useEffect(() => {
    if (theme !== 'auto') return;

    const checkTime = () => {
      const newResolvedTheme = getTimeBasedTheme();
      if (newResolvedTheme !== resolvedTheme) {
        setResolvedTheme(newResolvedTheme);
        applyTheme(newResolvedTheme);
      }
    };

    // Check every minute for time-based theme changes
    const interval = setInterval(checkTime, 60000);

    // Also check when the window regains focus (in case user was away)
    const handleFocus = () => checkTime();
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [theme, resolvedTheme]);

  // Function to set theme and persist to localStorage
  const setTheme = (newTheme: Theme) => {
    const resolved = resolveTheme(newTheme);
    
    setThemeState(newTheme);
    setResolvedTheme(resolved);
    
    // Persist to localStorage
    try {
      localStorage.setItem('theme', newTheme);
    } catch (error) {
      console.warn('Failed to save theme preference:', error);
    }
    
    // Apply to DOM
    applyTheme(resolved);
  };

  // Function to cycle through themes: auto -> light -> dark -> auto
  const toggleTheme = () => {
    if (theme === 'auto') {
      // If currently auto, switch to the opposite of what's currently shown
      const nextTheme = resolvedTheme === 'light' ? 'dark' : 'light';
      setTheme(nextTheme);
    } else if (theme === 'light') {
      setTheme('dark');
    } else {
      setTheme('auto');
    }
  };

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
  };
}

// Export utility functions for external use
export { getTimeBasedTheme, resolveTheme };