import { MapPin, Trash2, Users } from 'lucide-react';
import type { Grupo } from '../types';

export const categoryCover: Record<string, string> = {
  Livros: '📚',
  Trilha: '🥾',
  Corrida: '🏃',
  Teatro: '🎭',
  Gastronomia: '🍷',
  Jogos: '🎲',
  Outros: '✨',
};

export const categoryTone: Record<string, string> = {
  Livros:
    'border-brand-200 bg-brand-100 text-brand-700 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300',
  Trilha:
    'border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  Corrida:
    'border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300',
  Teatro:
    'border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300',
  Gastronomia:
    'border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300',
  Jogos:
    'border-sky-200 bg-sky-100 text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300',
  Outros:
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
};

export const categoryBanner: Record<string, string> = {
  Livros: 'from-violet-700 via-brand-700 to-indigo-900',
  Trilha: 'from-emerald-700 via-teal-700 to-slate-900',
  Corrida: 'from-amber-600 via-orange-700 to-slate-900',
  Teatro: 'from-rose-700 via-fuchsia-800 to-slate-900',
  Gastronomia: 'from-orange-700 via-red-800 to-slate-900',
  Jogos: 'from-sky-700 via-indigo-800 to-slate-900',
  Outros: 'from-slate-600 via-zinc-700 to-slate-900',
};

export function participantesLabel(total: number) {
  return total === 1 ? '1 participante' : `${total} participantes`;
}

type GrupoCardProps = {
  grupo: Grupo;
  onOpen: () => void;
  canDelete?: boolean;
  onDelete?: () => void;
};

export function GrupoCard({ grupo, onOpen, canDelete, onDelete }: GrupoCardProps) {
  const tone = categoryTone[grupo.categoria] ?? categoryTone.Livros;
  const banner = categoryBanner[grupo.categoria] ?? categoryBanner.Livros;
  const total = grupo._count?.membros ?? 0;

  return (
    <article
      className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:border-brand-500 hover:shadow-xl hover:shadow-brand-500/10 dark:border-darkborder dark:bg-darkcard dark:hover:border-brand-500"
      onClick={onOpen}
    >
      <div>
        <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${banner}`}>
          <div className="absolute inset-0 bg-gradient-to-t from-darkcard via-transparent to-transparent opacity-80" />
          <span className="absolute inset-0 flex items-center justify-center text-6xl opacity-80">
            {categoryCover[grupo.categoria] || '✨'}
          </span>
          <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${tone}`}>
              {grupo.categoria}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
              🗓️ {grupo.frequencia}
            </span>
          </div>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-500 dark:text-white">
            {grupo.nome}
          </h3>
          <p className="flex items-center text-xs font-medium text-slate-500 dark:text-slate-400">
            <MapPin className="mr-1 h-3.5 w-3.5 text-brand-500" />
            {grupo.cidade}
          </p>
          <p className="flex items-center text-xs font-semibold text-brand-600 dark:text-brand-400">
            <Users className="mr-1 h-3.5 w-3.5" />
            {participantesLabel(total)}
          </p>
          <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {grupo.descricao}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3 dark:border-darkborder/60 dark:bg-darkbg/50">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Criado por {grupo.criador.nome}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
            className="rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-brand-500"
          >
            Ver grupo
          </button>
          {canDelete && (
            <button
              type="button"
              aria-label="Excluir"
              title="Excluir"
              onClick={(event) => {
                event.stopPropagation();
                onDelete?.();
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
