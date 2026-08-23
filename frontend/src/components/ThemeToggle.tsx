import { Moon, Sun } from 'lucide-react';

type ThemeToggleProps = {
  dark: boolean;
  onToggle: () => void;
};

export function ThemeToggle({ dark, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      aria-label="Alternar tema"
      onClick={onToggle}
      className="rounded-full border border-stone-300 p-2 text-stone-600 transition hover:border-ember-400 hover:text-ember-500 dark:border-stone-700 dark:text-stone-300 dark:hover:border-ember-400"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
