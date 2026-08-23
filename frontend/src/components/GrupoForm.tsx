import { useState, type FormEvent } from 'react';
import { CATEGORIAS, FREQUENCIAS } from '../constants';
import type { GrupoInput } from '../types';

const empty: GrupoInput = {
  nome: '',
  categoria: '',
  cidade: '',
  frequencia: '',
  descricao: '',
};

type GrupoFormProps = {
  onCreate: (data: GrupoInput) => Promise<boolean>;
};

export function GrupoForm({ onCreate }: GrupoFormProps) {
  const [form, setForm] = useState<GrupoInput>(empty);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await onCreate(form);
    if (ok) setForm(empty);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-[#1c1814]"
    >
      <h2 className="font-display text-2xl">Criar grupo</h2>
      <p className="mt-1 text-sm text-stone-500">Encontre pessoas perto de você pelos mesmos interesses.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Nome
          <input
            required
            minLength={3}
            placeholder="Ex.: Clube do Livro"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className="rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Cidade
          <input
            required
            minLength={2}
            placeholder="São Paulo"
            value={form.cidade}
            onChange={(e) => setForm({ ...form, cidade: e.target.value })}
            className="rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Categoria
          <select
            required
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            className="rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700 dark:bg-[#1c1814]"
          >
            <option value="">Selecione</option>
            {CATEGORIAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Frequência
          <select
            required
            value={form.frequencia}
            onChange={(e) => setForm({ ...form, frequencia: e.target.value })}
            className="rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700 dark:bg-[#1c1814]"
          >
            <option value="">Selecione</option>
            {FREQUENCIAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Descrição
          <textarea
            required
            minLength={10}
            placeholder="Conte sobre o objetivo e o perfil do grupo."
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            className="min-h-24 rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700"
          />
        </label>
      </div>
      <button
        type="submit"
        className="mt-4 rounded-full bg-ember-500 px-5 py-2 text-sm font-semibold text-stone-950"
      >
        Cadastrar grupo
      </button>
    </form>
  );
}
