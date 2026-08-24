import { useEffect, useState, type FormEvent } from 'react';
import { CalendarClock, MapPin, MessageCircle, Pencil, UserMinus, UserPlus, Users, X } from 'lucide-react';
import type { Evento, Grupo, GrupoInput, Membro, User } from '../types';
import { api } from '../services/api';
import { CATEGORIAS, FREQUENCIAS } from '../constants';
import { categoryBanner, categoryCover, categoryTone, participantesLabel } from './GrupoCard';

export function formatarDataHora(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' });
}

type GrupoDetailsModalProps = {
  grupo: Grupo;
  user: User | null;
  onClose: () => void;
  onInscrito: () => void;
  onSaiu: () => void;
  onAtualizado: (grupo: Grupo) => void;
  onError: (message: string) => void;
};

function toEditForm(grupo: Grupo): GrupoInput {
  return {
    nome: grupo.nome,
    categoria: grupo.categoria,
    cidade: grupo.cidade,
    frequencia: grupo.frequencia,
    descricao: grupo.descricao,
    whatsapp: grupo.whatsapp ?? '',
  };
}

export function GrupoDetailsModal({ grupo, user, onClose, onInscrito, onSaiu, onAtualizado, onError }: GrupoDetailsModalProps) {
  const tone = categoryTone[grupo.categoria] ?? categoryTone.Livros;
  const banner = categoryBanner[grupo.categoria] ?? categoryBanner.Livros;
  const [membros, setMembros] = useState<Membro[]>([]);
  const [proximo, setProximo] = useState<Evento | null>(null);
  const [nome, setNome] = useState(user?.nome ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [titulo, setTitulo] = useState('');
  const [dataHora, setDataHora] = useState('');
  const [local, setLocal] = useState('');
  const [descricaoEvento, setDescricaoEvento] = useState('');
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [justJoined, setJustJoined] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<GrupoInput>(() => toEditForm(grupo));
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    setJustJoined(false);
    setEditing(false);
    setEditForm(toEditForm(grupo));
    api
      .listMembros(grupo.id)
      .then((data) => setMembros(data.membros))
      .catch((error: Error) => onError(error.message));
    api
      .listEventos(grupo.id)
      .then((data) => setProximo(data.proximo))
      .catch((error: Error) => onError(error.message));
  }, [grupo.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    try {
      const membro = await api.inscrever(grupo.id, { nome, email });
      setMembros((current) => [...current, membro]);
      setJustJoined(true);
      setNome(user?.nome ?? '');
      setEmail(user?.email ?? '');
      onInscrito();
    } catch (error) {
      onError(error instanceof Error ? error.message : String(error));
    } finally {
      setSending(false);
    }
  }

  async function handleLeave() {
    setLeaving(true);
    try {
      await api.descadastrar(grupo.id);
      setMembros((current) =>
        current.filter((membro) => membro.email.toLowerCase() !== user?.email.toLowerCase()),
      );
      setJustJoined(false);
      onSaiu();
    } catch (error) {
      onError(error instanceof Error ? error.message : String(error));
    } finally {
      setLeaving(false);
    }
  }

  async function handleEvento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setScheduling(true);
    try {
      await api.criarEvento(grupo.id, {
        titulo,
        dataHora,
        local,
        descricao: descricaoEvento,
      });
      const data = await api.listEventos(grupo.id);
      setProximo(data.proximo);
      setTitulo('');
      setDataHora('');
      setLocal('');
      setDescricaoEvento('');
    } catch (error) {
      onError(error instanceof Error ? error.message : String(error));
    } finally {
      setScheduling(false);
    }
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingEdit(true);
    try {
      const atualizado = await api.update(grupo.id, editForm);
      onAtualizado(atualizado);
      setEditing(false);
    } catch (error) {
      onError(error instanceof Error ? error.message : String(error));
    } finally {
      setSavingEdit(false);
    }
  }

  const isCreator = user?.id === grupo.criadorId;
  const isMember =
    justJoined ||
    Boolean(user && membros.some((membro) => membro.email.toLowerCase() === user.email.toLowerCase()));
  const canJoin = Boolean(user) && !isCreator && !isMember;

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
          {grupo.whatsapp && (
            <a
              href={grupo.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
            >
              <MessageCircle className="h-4 w-4" />
              Entrar no grupo do WhatsApp
            </a>
          )}
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">Criado por {grupo.criador.nome}.</p>
            {isCreator && (
              <button
                type="button"
                onClick={() => setEditing((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/40"
              >
                <Pencil className="h-3.5 w-3.5" />
                {editing ? 'Cancelar edição' : 'Editar grupo'}
              </button>
            )}
          </div>
          {editing && (
            <form onSubmit={handleUpdate} className="space-y-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-900 dark:bg-brand-950/30">
              <input
                required
                minLength={3}
                value={editForm.nome}
                onChange={(event) => setEditForm({ ...editForm, nome: event.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  required
                  value={editForm.categoria}
                  onChange={(event) => setEditForm({ ...editForm, categoria: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                >
                  {CATEGORIAS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={editForm.frequencia}
                  onChange={(event) => setEditForm({ ...editForm, frequencia: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                >
                  {FREQUENCIAS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                minLength={2}
                value={editForm.cidade}
                onChange={(event) => setEditForm({ ...editForm, cidade: event.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={editForm.descricao}
                onChange={(event) => setEditForm({ ...editForm, descricao: event.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
              />
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                Grupo do WhatsApp
                <input
                  type="url"
                  placeholder="https://chat.whatsapp.com/..."
                  value={editForm.whatsapp}
                  onChange={(event) => setEditForm({ ...editForm, whatsapp: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                />
              </label>
              <button
                type="submit"
                disabled={savingEdit}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-500 disabled:opacity-60"
              >
                {savingEdit ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </form>
          )}

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-darkborder dark:bg-darkbg">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              <CalendarClock className="h-4 w-4 text-brand-500" />
              Próximo Encontro
            </h3>
            {proximo ? (
              <div className="space-y-1 text-sm text-slate-700 dark:text-slate-200">
                <p className="text-base font-bold text-slate-900 dark:text-white">{proximo.titulo}</p>
                <p>{formatarDataHora(proximo.dataHora)}</p>
                <p className="flex items-center">
                  <MapPin className="mr-1 h-3.5 w-3.5 text-brand-500" />
                  {proximo.local}
                </p>
                <p className="pt-1 text-slate-600 dark:text-slate-300">{proximo.descricao}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum encontro agendado ainda.</p>
            )}
            {isCreator && (
              <form onSubmit={handleEvento} className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-darkborder">
                <p className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                  {proximo ? 'Atualizar encontro' : 'Agendar encontro'}
                </p>
                {proximo && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Um novo cadastro substitui o encontro anterior.
                  </p>
                )}
                <input
                  required
                  minLength={3}
                  placeholder="Título"
                  value={titulo}
                  onChange={(event) => setTitulo(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                />
                <input
                  required
                  type="datetime-local"
                  value={dataHora}
                  onChange={(event) => setDataHora(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                />
                <input
                  required
                  minLength={2}
                  placeholder="Local"
                  value={local}
                  onChange={(event) => setLocal(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                />
                <textarea
                  required
                  minLength={10}
                  placeholder="Descrição do encontro"
                  value={descricaoEvento}
                  onChange={(event) => setDescricaoEvento(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-darkborder dark:bg-darkcard dark:text-white"
                />
                <button
                  type="submit"
                  disabled={scheduling}
                  className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-500 disabled:opacity-60"
                >
                  {scheduling ? 'Salvando...' : proximo ? 'Atualizar encontro' : 'Agendar encontro'}
                </button>
              </form>
            )}
          </section>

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
          ) : isMember ? (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-darkborder dark:bg-darkbg">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Você já faz parte deste grupo.</p>
              <button
                type="button"
                disabled={leaving}
                onClick={handleLeave}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900 dark:bg-darkcard dark:text-rose-300 dark:hover:bg-rose-950/40"
              >
                <UserMinus className="h-4 w-4" />
                {leaving ? 'Saindo...' : 'Descadastrar-se'}
              </button>
            </div>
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
