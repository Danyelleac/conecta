import { useEffect, useState, type FormEvent } from 'react';
import { Compass, LogIn, PlusCircle, Sparkles, X } from 'lucide-react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { Header } from './components/Header';
import { GrupoCard } from './components/GrupoCard';
import { GrupoDetailsModal } from './components/GrupoDetailsModal';
import { GrupoFilters } from './components/GrupoFilters';
import { GrupoForm } from './components/GrupoForm';
import { api } from './services/api';
import type { Grupo, GrupoInput, User } from './types';

type AuthMode = 'login' | 'register';

export function savedUser(): User | null {
  const stored = localStorage.getItem('conecta-user');
  return stored ? (JSON.parse(stored) as User) : null;
}

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-darkborder dark:bg-darkbg dark:text-white';

export default function App() {
  const [dark, setDark] = useState(true);
  const [user, setUser] = useState<User | null>(savedUser);
  const [groups, setGroups] = useState<Grupo[]>([]);
  const [toast, setToast] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [selected, setSelected] = useState<Grupo | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Grupo | null>(null);
  const [cidade, setCidade] = useState('');
  const [categoria, setCategoria] = useState('');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const hasFilters = Boolean(cidade.trim() || categoria);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    api
      .list({ cidade, categoria })
      .then(setGroups)
      .catch((error: Error) => setToast(error.message));
  }, [cidade, categoria]);

  function persist(next: User | null) {
    setUser(next);
    if (next) localStorage.setItem('conecta-user', JSON.stringify(next));
    else localStorage.removeItem('conecta-user');
  }

  async function handleCreate(data: GrupoInput) {
    if (!user) {
      setAuthOpen(true);
      return false;
    }
    try {
      const created = await api.create(data);
      setGroups((current) => [created, ...current]);
      setToast('Grupo cadastrado com sucesso e inserido na lista!');
      return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authMode === 'register' && senha !== confirmarSenha) {
      setToast('As senhas não coincidem.');
      return;
    }
    try {
      const next =
        authMode === 'login'
          ? await api.login({ email, senha })
          : await api.register({ nome, email, senha });
      persist(next);
      setAuthOpen(false);
      setSenha('');
      setConfirmarSenha('');
    } catch (error) {
      setToast(error instanceof Error ? error.message : String(error));
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await api.remove(pendingDelete.id);
      setGroups((current) => current.filter((grupo) => grupo.id !== pendingDelete.id));
      if (selected?.id === pendingDelete.id) setSelected(null);
      setPendingDelete(null);
    } catch (error) {
      setToast(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 transition-colors duration-300 dark:bg-darkbg dark:text-slate-100">
      <Header
        user={user}
        dark={dark}
        count={groups.length}
        onTheme={() => setDark((value) => !value)}
        onLogin={() => setAuthOpen(true)}
        onLogout={() => persist(null)}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="relative mb-10 overflow-hidden rounded-3xl border border-brand-800/40 bg-gradient-to-br from-brand-900 via-darkcard to-slate-950 p-6 shadow-2xl shadow-brand-950/50 sm:p-10">
          <div className="pointer-events-none absolute -bottom-10 -right-10 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -top-10 right-40 h-48 w-48 rounded-full bg-purple-500/10 blur-2xl" />
          <div className="relative z-10 max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/20 px-3 py-1 text-xs font-semibold text-brand-300">
              <Sparkles className="h-3.5 w-3.5" /> Descubra novas conexões locais
            </span>
            <h1 className="mb-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Encontre seu grupo, compartilhe momentos e viva novas experiências.
            </h1>
            <p className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
              Seja para ler um bom livro, fazer trilhas no fim de semana ou correr no parque. Crie comunidades locais
              de forma simples e rápida.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#criar"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500"
              >
                <PlusCircle className="h-4 w-4" /> Criar um Grupo
              </a>
              <a
                href="#grupos"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Compass className="h-4 w-4" /> Explorar Grupos
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <GrupoForm onCreate={handleCreate} />
          </div>
          <section id="grupos" className="space-y-6 lg:col-span-7">
            <GrupoFilters
              cidade={cidade}
              categoria={categoria}
              onCidade={setCidade}
              onCategoria={setCategoria}
            />
            {groups.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-darkborder dark:bg-darkcard">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {hasFilters
                    ? 'Nenhum grupo encontrado para esses filtros...'
                    : 'Nenhum grupo cadastrado ainda.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {groups.map((grupo) => (
                  <GrupoCard
                    key={grupo.id}
                    grupo={grupo}
                    onOpen={() => setSelected(grupo)}
                    canDelete={user?.id === grupo.criadorId}
                    onDelete={() => setPendingDelete(grupo)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {selected && (
        <GrupoDetailsModal
          grupo={selected}
          user={user}
          onClose={() => setSelected(null)}
          onInscrito={() => {
            const next = (grupo: Grupo) =>
              grupo.id === selected.id
                ? { ...grupo, _count: { membros: (grupo._count?.membros ?? 0) + 1 } }
                : grupo;
            setGroups((current) => current.map(next));
            setSelected((current) => (current ? next(current) : current));
            setToast('Inscrição confirmada! Você agora faz parte do grupo.');
          }}
          onSaiu={() => {
            const next = (grupo: Grupo) =>
              grupo.id === selected.id
                ? { ...grupo, _count: { membros: Math.max(0, (grupo._count?.membros ?? 0) - 1) } }
                : grupo;
            setGroups((current) => current.map(next));
            setSelected((current) => (current ? next(current) : current));
            setToast('Você saiu do grupo.');
          }}
          onAtualizado={(atualizado) => {
            setGroups((current) => current.map((grupo) => (grupo.id === atualizado.id ? atualizado : grupo)));
            setSelected(atualizado);
            setToast('Grupo atualizado.');
          }}
          onError={(message) => setToast(message)}
        />
      )}
      {pendingDelete && (
        <ConfirmDeleteModal
          nome={pendingDelete.nome}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAuth}
            className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-darkborder dark:bg-darkcard sm:p-8"
          >
            <button
              type="button"
              onClick={() => setAuthOpen(false)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-500">
                <LogIn className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {authMode === 'login' ? 'Entrar no Conecta' : 'Criar conta'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {authMode === 'login'
                  ? 'Acesse sua conta para criar e gerenciar grupos'
                  : 'Cadastre-se para criar grupos de interesse'}
              </p>
            </div>
            <div className="space-y-4">
              {authMode === 'register' && (
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                  Seu Nome
                  <input
                    required
                    minLength={2}
                    placeholder="Seu nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className={`${fieldClass} mt-1`}
                  />
                </label>
              )}
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                E-mail
                <input
                  required
                  type="email"
                  placeholder="voce@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                Senha
                <input
                  required
                  minLength={6}
                  type="password"
                  placeholder="Mínimo de 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              {authMode === 'register' && (
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                  Confirmar senha
                  <input
                    required
                    minLength={6}
                    type="password"
                    placeholder="Repita a senha"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    className={`${fieldClass} mt-1`}
                  />
                </label>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-500"
              >
                {authMode === 'login' ? 'Entrar' : 'Cadastrar'}
              </button>
              <button
                type="button"
                className="w-full text-xs font-semibold text-slate-500 hover:text-brand-500"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setConfirmarSenha('');
                }}
              >
                {authMode === 'login' ? 'Quero criar conta' : 'Já tenho conta'}
              </button>
            </div>
          </form>
        </div>
      )}
      {toast && (
        <button
          type="button"
          onClick={() => setToast('')}
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
        >
          {toast}
        </button>
      )}
    </div>
  );
}
