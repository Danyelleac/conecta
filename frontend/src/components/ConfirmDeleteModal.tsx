type ConfirmDeleteModalProps = {
  nome: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDeleteModal({ nome, onConfirm, onCancel }: ConfirmDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 dark:bg-[#1c1814]">
        <h2 className="font-display text-2xl">Excluir grupo</h2>
        <p className="mt-2 text-sm text-stone-500">
          Tem certeza que deseja excluir <strong>{nome}</strong>? Essa ação não pode ser desfeita.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-sm text-stone-500"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-ember-500 px-4 py-2 text-sm font-medium text-stone-950"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}
