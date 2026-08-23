import { CATEGORIAS } from '../constants';

type GrupoFiltersProps = {
  cidade: string;
  categoria: string;
  onCidade: (value: string) => void;
  onCategoria: (value: string) => void;
};

export function GrupoFilters({ cidade, categoria, onCidade, onCategoria }: GrupoFiltersProps) {
  return (
    <div className="mt-4 space-y-3">
      <input
        value={cidade}
        onChange={(e) => onCidade(e.target.value)}
        placeholder="Filtrar por cidade"
        aria-label="Filtrar por cidade"
        className="w-full rounded-xl border border-stone-300 bg-transparent px-3 py-2 dark:border-stone-700"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onCategoria('')}
          className={`rounded-full px-3 py-1 text-sm ${
            categoria === ''
              ? 'bg-ember-500 text-stone-950'
              : 'border border-stone-300 dark:border-stone-700'
          }`}
        >
          Todas
        </button>
        {CATEGORIAS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onCategoria(item)}
            className={`rounded-full px-3 py-1 text-sm ${
              categoria === item
                ? 'bg-ember-500 text-stone-950'
                : 'border border-stone-300 dark:border-stone-700'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
