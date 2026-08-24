import { LogIn, LogOut } from 'lucide-react';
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
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 glass-panel transition-colors dark:border-darkborder dark:bg-darkbg/80">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-3">
          <div className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-purple-400 text-2xl font-extrabold tracking-tighter text-white shadow-lg shadow-brand-500/30">
            C
          </div>
          <div>
            <span className="bg-gradient-to-r from-brand-600 via-purple-500 to-pink-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent dark:from-brand-300 dark:via-purple-300 dark:to-pink-400">
              Conecta
            </span>
            <p className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 sm:block">
              Conectando pessoas através de interesses em comum
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-600 dark:border-darkborder dark:bg-darkcard dark:text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {count} grupos ativos
            </span>
          </div>
          <ThemeToggle dark={dark} onToggle={onTheme} />
          <div className="flex items-center space-x-2 border-l border-slate-200 pl-2 dark:border-darkborder">
            {user ? (
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-400 bg-brand-600 text-xs font-bold text-white">
                  {user.nome[0]}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-bold leading-tight text-slate-900 dark:text-white">
                    {user.nome}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Membro Conecta</p>
                </div>
                <button
                  type="button"
                  title="Sair"
                  onClick={onLogout}
                  className="ml-1 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-rose-500"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-brand-500"
              >
                <LogIn size={16} />
                Entrar
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
