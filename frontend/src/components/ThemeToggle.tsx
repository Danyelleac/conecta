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
      title="Alternar tema"
      onClick={onToggle}
      className="rounded-xl border border-slate-200 bg-slate-100 p-2.5 text-slate-600 transition hover:bg-slate-200 dark:border-darkborder dark:bg-darkcard dark:text-brand-300 dark:hover:bg-brand-950/60"
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
