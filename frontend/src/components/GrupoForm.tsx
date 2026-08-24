import { useState, type FormEvent } from 'react';
import { PlusCircle, UsersRound } from 'lucide-react';
import { CATEGORIAS, FREQUENCIAS } from '../constants';
import type { GrupoInput } from '../types';

const empty: GrupoInput = {
  nome: '',
  categoria: '',
  cidade: '',
  frequencia: '',
  descricao: '',
  whatsapp: '',
};

type GrupoFormProps = {
  onCreate: (data: GrupoInput) => Promise<boolean>;
};

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-darkborder dark:bg-darkbg/70 dark:text-white';

export function GrupoForm({ onCreate }: GrupoFormProps) {
  const [form, setForm] = useState<GrupoInput>(empty);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await onCreate(form);
    if (ok) setForm(empty);
  }

  return (
    <section
      id="criar"
      className="sticky top-28 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 transition-colors dark:border-darkborder dark:bg-darkcard dark:shadow-none sm:p-8"
    >
      <div className="mb-6 flex items-center space-x-3 border-b border-slate-100 pb-4 dark:border-darkborder">
        <div className="rounded-2xl border border-brand-200 bg-brand-100 p-2.5 text-brand-600 dark:border-brand-800 dark:bg-brand-950/80 dark:text-brand-400">
          <UsersRound className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Cadastrar Novo Grupo</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Preencha os campos para criar sua comunidade</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Nome do Grupo <span className="text-purple-500">*</span>
          <input
            required
            minLength={3}
            placeholder="Ex.: Clube do Livro"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Categoria <span className="text-purple-500">*</span>
            <select
              required
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className={`${fieldClass} mt-1.5`}
            >
              <option value="">Selecione...</option>
              {CATEGORIAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Frequência <span className="text-purple-500">*</span>
            <select
              required
              value={form.frequencia}
              onChange={(e) => setForm({ ...form, frequencia: e.target.value })}
              className={`${fieldClass} mt-1.5`}
            >
              <option value="">Selecione...</option>
              {FREQUENCIAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Cidade / UF <span className="text-purple-500">*</span>
          <input
            required
            minLength={2}
            placeholder="São Paulo"
            value={form.cidade}
            onChange={(e) => setForm({ ...form, cidade: e.target.value })}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Descrição do Grupo <span className="text-purple-500">*</span>
          <textarea
            required
            minLength={10}
            rows={3}
            placeholder="Conte sobre o objetivo e o perfil do grupo."
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            className={`${fieldClass} mt-1.5 resize-none`}
          />
        </label>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Grupo do WhatsApp
          <input
            type="url"
            placeholder="https://chat.whatsapp.com/..."
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
        <button
          type="submit"
          className="mt-2 flex w-full cursor-pointer items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition hover:from-brand-500 hover:to-indigo-500"
        >
          <PlusCircle className="h-5 w-5" />
          <span>Cadastrar grupo</span>
        </button>
      </form>
    </section>
  );
}
