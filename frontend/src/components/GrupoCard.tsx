import { MapPin, Repeat } from 'lucide-react';
import type { Grupo } from '../types';

export const categoryCover: Record<string, string> = {
  Livros: '📚',
  Trilha: '🥾',
  Corrida: '🏃',
  Teatro: '🎭',
  Gastronomia: '🍽️',
  Jogos: '🎲',
};

type GrupoCardProps = {
  grupo: Grupo;
  onOpen: () => void;
};

export function GrupoCard({ grupo, onOpen }: GrupoCardProps) {
  return (
    <article className="flex flex-col rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-[#1c1814]">
      <button type="button" onClick={onOpen} className="text-left">
        <span className="text-2xl">{categoryCover[grupo.categoria] || '✨'}</span>
        <h3 className="mt-2 font-display text-xl">{grupo.nome}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-stone-500">
          <MapPin size={14} /> {grupo.cidade}
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm text-stone-500">
          <Repeat size={14} /> {grupo.frequencia} · {grupo.categoria}
        </p>
      </button>
      <button
        type="button"
        onClick={onOpen}
        className="mt-4 self-start text-sm font-medium text-ember-500"
      >
        Ver grupo
      </button>
    </article>
  );
}
