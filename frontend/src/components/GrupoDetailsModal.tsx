import { useEffect, useState, type FormEvent } from 'react';
import { MapPin, UserPlus, Users, X } from 'lucide-react';
import type { Grupo, Membro, User } from '../types';
import { api } from '../services/api';
import { categoryBanner, categoryCover, categoryTone, participantesLabel } from './GrupoCard';

type GrupoDetailsModalProps = {
  grupo: Grupo;
  user: User | null;
  onClose: () => void;
  onInscrito: () => void;
  onError: (message: string) => void;
};

export function GrupoDetailsModal({ grupo, user, onClose, onInscrito, onError }: GrupoDetailsModalProps) {
  const tone = categoryTone[grupo.categoria] ?? categoryTone.Livros;
  const banner = categoryBanner[grupo.categoria] ?? categoryBanner.Livros;
  const [membros, setMembros] = useState<Membro[]>([]);
  const [nome, setNome] = useState(user?.nome ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .listMembros(grupo.id)
      .then((data) => setMembros(data.membros))
      .catch((error: Error) => onError(error.message));
  }, [grupo.id, onError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    try {
      const membro = await api.inscrever(grupo.id, { nome, email });
      setMembros((current) => [...current, membro]);
      setNome(user?.nome ?? '');
      setEmail(user?.email ?? '');
      onInscrito();
    } catch (error) {
      onError(error instanceof Error ? error.message : String(error));
    } finally {
      setSending(false);
    }
  }

  const isCreator = user?.id === grupo.criadorId;
  const canJoin = Boolean(user) && !isCreator;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <section
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-darkborder dark:bg-darkcard"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-slate-900/60 p-2 text-white backdrop-blur-md hover:bg-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
        <div className={`relative h-40 w-full bg-gradient-to-br sm:h-52 ${banner}`}>
          <div className="absolute inset-0 bg-gradient-to-t from-darkcard via-darkcard/50 to-transparent" />
          <span className="absolute inset-0 flex items-center justify-center text-7xl opacity-70">
            {categoryCover[grupo.categoria] || '✨'}
          </span>
          <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between">
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${tone}`}>
              {grupo.categoria}
            </span>
            <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              🗓️ Frequência: {grupo.frequencia}
            </span>
          </div>
        </div>
        <div className="space-y-5 overflow-y-auto p-6">
          <div>
            <h2 className="mb-1 text-2xl font-extrabold text-slate-900 dark:text-white">{grupo.nome}</h2>
            <p className="flex items-center text-xs font-medium text-slate-500 dark:text-slate-400">
              <MapPin className="mr-1 h-4 w-4 text-brand-500" />
              {grupo.cidade}
            </p>
            <p className="mt-2 flex items-center text-sm font-semibold text-brand-600 dark:text-brand-400">
              <Users className="mr-1.5 h-4 w-4" />
              {participantesLabel(membros.length || grupo._count?.membros || 0)}
            </p>
          </div>
          <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:border-darkborder dark:bg-darkbg dark:text-slate-200">
            {grupo.descricao}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Criado por {grupo.criador.nome}.</p>

          <section>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              Participantes
            </h3>
            {membros.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum participante ainda. Seja o primeiro!</p>
            ) : (
              <ul className="space-y-2">
                {membros.map((membro) => (
                  <li
                    key={membro.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkbg"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{membro.nome}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{membro.email}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {isCreator ? (
            <p className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4 text-sm font-medium text-slate-700 dark:border-brand-900 dark:bg-brand-950/30 dark:text-slate-200">
              Você criou este grupo e já consta como participante.
            </p>
          ) : canJoin ? (
          <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-900 dark:bg-brand-950/30">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
              <UserPlus className="h-4 w-4 text-brand-500" />
              Inscrever-se neste grupo
            </div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
              Nome
              <input
                required
                minLength={2}
                placeholder="Seu nome"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-darkborder dark:bg-darkbg dark:text-white"
              />
            </label>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
              E-mail
              <input
                required
                type="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-darkborder dark:bg-darkbg dark:text-white"
              />
            </label>
            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {sending ? 'Inscrevendo...' : 'Confirmar inscrição'}
            </button>
          </form>
          ) : null}
        </div>
      </section>
    </div>
  );
}
