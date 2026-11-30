import { Sun, Moon, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../hooks/useTheme';

interface ThemeToggleProps {
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  showLabel?: boolean;
}

export function ThemeToggle({ 
  variant = 'ghost', 
  size = 'default',
  showLabel = false 
}: ThemeToggleProps) {
  const { theme, resolvedTheme, toggleTheme } = useTheme();

  const getIcon = () => {
    if (theme === 'auto') {
      return <Clock className="h-4 w-4" />;
    }
    return resolvedTheme === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;
  };

  const getLabel = () => {
    if (theme === 'auto') {
      return `Auto (${resolvedTheme})`;
    }
    return theme === 'light' ? 'Light' : 'Dark';
  };

  const getTooltipText = () => {
    if (theme === 'auto') {
      return `Auto mode (currently ${resolvedTheme}) - Click to switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`;
    }
    if (theme === 'light') {
      return 'Light mode - Click to switch to dark mode';
    }
    return 'Dark mode - Click to switch to auto mode';
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={toggleTheme}
      className="transition-all duration-300 hover:scale-105"
      title={getTooltipText()}
    >
      <div className="flex items-center space-x-2">
        <div className="transition-transform duration-300 hover:rotate-12">
          {getIcon()}
        </div>
        {showLabel && (
          <span className="text-sm">{getLabel()}</span>
        )}
      </div>
    </Button>
  );
}