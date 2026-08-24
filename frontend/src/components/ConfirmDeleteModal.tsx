type ConfirmDeleteModalProps = {
  nome: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDeleteModal({ nome, onConfirm, onCancel }: ConfirmDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <section className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-darkborder dark:bg-darkcard sm:p-8">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Excluir grupo</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Tem certeza que deseja excluir <strong className="text-slate-900 dark:text-white">{nome}</strong>? Essa ação
          não pode ser desfeita.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="w-1/2 rounded-xl bg-slate-200 py-3 text-sm font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-1/2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-rose-500"
          >
            Excluir
          </button>
        </div>
      </section>
    </div>
  );
}
