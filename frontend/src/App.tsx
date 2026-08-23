import { useEffect, useState, type FormEvent } from 'react';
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
      return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const next =
        authMode === 'login'
          ? await api.login({ email, senha })
          : await api.register({ nome, email, senha });
      persist(next);
      setAuthOpen(false);
      setSenha('');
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
    <div className="min-h-screen">
      <Header
        user={user}
        dark={dark}
        count={groups.length}
        onTheme={() => setDark((value) => !value)}
        onLogin={() => setAuthOpen(true)}
        onLogout={() => persist(null)}
      />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_1.2fr]">
        <GrupoForm onCreate={handleCreate} />
        <section>
          <h2 className="font-display text-2xl">Grupos próximos</h2>
          <GrupoFilters
            cidade={cidade}
            categoria={categoria}
            onCidade={setCidade}
            onCategoria={setCategoria}
          />
          {groups.length === 0 ? (
            <p className="mt-6 text-stone-500">
              {hasFilters
                ? 'Nenhum grupo encontrado para esses filtros...'
                : 'Nenhum grupo cadastrado ainda.'}
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
      </main>
      {selected && <GrupoDetailsModal grupo={selected} onClose={() => setSelected(null)} />}
      {pendingDelete && (
        <ConfirmDeleteModal
          nome={pendingDelete.nome}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
      {authOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAuth}
            className="w-full max-w-sm rounded-3xl bg-white p-6 dark:bg-[#1c1814]"
          >
            <h2 className="font-display text-2xl">
              {authMode === 'login' ? 'Entrar no Conecta' : 'Criar conta'}
            </h2>
            {authMode === 'register' && (
              <input
                required
                minLength={2}
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mt-4 w-full rounded-xl border border-stone-300 px-3 py-2 dark:border-stone-700 dark:bg-transparent"
              />
            )}
            <input
              required
              type="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-3 w-full rounded-xl border border-stone-300 px-3 py-2 dark:border-stone-700 dark:bg-transparent"
            />
            <input
              required
              minLength={6}
              type="password"
              placeholder="Mínimo de 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="mt-3 w-full rounded-xl border border-stone-300 px-3 py-2 dark:border-stone-700 dark:bg-transparent"
            />
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-ember-500 py-2 font-medium text-stone-950"
            >
              {authMode === 'login' ? 'Entrar' : 'Cadastrar'}
            </button>
            <button
              type="button"
              className="mt-3 w-full text-sm text-stone-500"
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            >
              {authMode === 'login' ? 'Quero criar conta' : 'Já tenho conta'}
            </button>
          </form>
        </div>
      )}
      {toast && (
        <button
          type="button"
          onClick={() => setToast('')}
          className="fixed bottom-4 right-4 rounded-2xl bg-stone-900 px-4 py-3 text-sm text-white"
        >
          {toast}
        </button>
      )}
    </div>
  );
}
