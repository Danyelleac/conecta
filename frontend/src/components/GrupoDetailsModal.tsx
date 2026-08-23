import { X } from 'lucide-react';
import type { Grupo } from '../types';
import { categoryCover } from './GrupoCard';

type GrupoDetailsModalProps = {
  grupo: Grupo;
  onClose: () => void;
};

export function GrupoDetailsModal({ grupo, onClose }: GrupoDetailsModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 dark:bg-[#1c1814]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-2xl">{categoryCover[grupo.categoria] || '✨'}</p>
            <h2 className="font-display text-2xl">{grupo.nome}</h2>
            <p className="text-sm text-stone-500">
              {grupo.cidade} · {grupo.frequencia} · criado por {grupo.criador.nome}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar">
            <X />
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed">{grupo.descricao}</p>
      </div>
    </div>
  );
}
