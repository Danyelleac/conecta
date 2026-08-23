import { LogIn, LogOut, Sparkles } from 'lucide-react';
import type { User } from '../types';
import { ThemeToggle } from './ThemeToggle';

type HeaderProps = {
  user: User | null;
  dark: boolean;
  count: number;
  onTheme: () => void;
  onLogin: () => void;
  onLogout: () => void;
};

export function Header({ user, dark, count, onTheme, onLogin, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur dark:border-stone-800 dark:bg-[#14110e]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ember-500 text-stone-950">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="font-display text-xl font-semibold tracking-tight">Conecta</p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {count} {count === 1 ? 'grupo' : 'grupos'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle dark={dark} onToggle={onTheme} />
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm sm:inline">{user.nome}</span>
              <button type="button" title="Sair" onClick={onLogout} className="rounded-full p-2 hover:text-ember-500">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-2 rounded-full bg-ember-500 px-4 py-2 text-sm font-medium text-stone-950"
            >
              <LogIn size={16} />
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
