import { CATEGORIAS } from '../constants';

type GrupoFiltersProps = {
  cidade: string;
  categoria: string;
  onCidade: (value: string) => void;
  onCategoria: (value: string) => void;
};

const tab = 'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition';

export function GrupoFilters({ cidade, categoria, onCidade, onCategoria }: GrupoFiltersProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 transition-colors dark:border-darkborder dark:bg-darkcard">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Grupos Cadastrados</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Exibindo os grupos disponíveis na plataforma</p>
      </div>
      <input
        value={cidade}
        onChange={(e) => onCidade(e.target.value)}
        placeholder="Filtrar por cidade"
        aria-label="Filtrar por cidade"
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-darkborder dark:bg-darkbg dark:text-white"
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onCategoria('')}
          className={`${tab} ${
            categoria === ''
              ? 'bg-brand-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:text-brand-500 dark:bg-darkbg dark:text-slate-400'
          }`}
        >
          Todas
        </button>
        {CATEGORIAS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onCategoria(item)}
            className={`${tab} ${
              categoria === item
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:text-brand-500 dark:bg-darkbg dark:text-slate-400'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
