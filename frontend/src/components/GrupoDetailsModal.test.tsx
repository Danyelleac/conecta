import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { GrupoDetailsModal } from './GrupoDetailsModal';
import { grupoLivros, userDanyelle, userLucas } from '../test/fixtures';

vi.mock('../services/api', () => ({
  api: {
    listMembros: vi.fn(),
    inscrever: vi.fn(),
  },
}));

import { api } from '../services/api';

const membroAna = {
  id: 1,
  nome: 'Ana Souza',
  email: 'ana@conecta.dev',
  createdAt: '2026-08-20T12:00:00.000Z',
};

describe('GrupoDetailsModal', () => {
  beforeEach(() => {
    vi.mocked(api.listMembros).mockResolvedValue({ total: 1, membros: [membroAna] });
    vi.mocked(api.inscrever).mockResolvedValue({
      id: 2,
      nome: userLucas.nome,
      email: userLucas.email,
      createdAt: '2026-08-23T12:00:00.000Z',
    });
  });

  it('mostra os dados públicos, a lista de membros e fecha', async () => {
    const onClose = vi.fn();
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={null}
        onClose={onClose}
        onInscrito={vi.fn()}
        onError={vi.fn()}
      />,
    );
    expect(screen.getByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText(/Danyelle Amarante/)).toBeInTheDocument();
    expect(await screen.findByText('Ana Souza')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Fechar'));
    expect(onClose).toHaveBeenCalled();
  });

  it('valida e envia a inscrição do participante', async () => {
    const onInscrito = vi.fn();
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userLucas}
        onClose={vi.fn()}
        onInscrito={onInscrito}
        onError={vi.fn()}
      />,
    );
    await screen.findByText('Ana Souza');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
    await waitFor(() =>
      expect(api.inscrever).toHaveBeenCalledWith(1, {
        nome: userLucas.nome,
        email: userLucas.email,
      }),
    );
    expect(onInscrito).toHaveBeenCalled();
  });

  it('não mostra o formulário de inscrição para a criadora', async () => {
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userDanyelle}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onError={vi.fn()}
      />,
    );
    await screen.findByText('Ana Souza');
    expect(screen.getByText('Você criou este grupo e já consta como participante.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
  });
});
