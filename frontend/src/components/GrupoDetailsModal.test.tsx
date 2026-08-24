import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { GrupoDetailsModal } from './GrupoDetailsModal';
import { grupoLivros, userDanyelle, userLucas } from '../test/fixtures';

vi.mock('../services/api', () => ({
  api: {
    listMembros: vi.fn(),
    inscrever: vi.fn(),
    descadastrar: vi.fn(),
    listEventos: vi.fn(),
    criarEvento: vi.fn(),
    update: vi.fn(),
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
    vi.mocked(api.listEventos).mockResolvedValue({
      eventos: [
        {
          id: 1,
          titulo: 'Café literário',
          dataHora: '2026-09-06T13:30:00.000Z',
          local: 'Café das Flores',
          descricao: 'Conversa sobre o livro do mês.',
          createdAt: '2026-08-01T12:00:00.000Z',
        },
      ],
      proximo: {
        id: 1,
        titulo: 'Café literário',
        dataHora: '2026-09-06T13:30:00.000Z',
        local: 'Café das Flores',
        descricao: 'Conversa sobre o livro do mês.',
        createdAt: '2026-08-01T12:00:00.000Z',
      },
    });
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
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    expect(screen.getByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText(/Danyelle Amarante/)).toBeInTheDocument();
    expect(await screen.findByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getByText('Próximo Encontro')).toBeInTheDocument();
    expect(screen.getByText('Café literário')).toBeInTheDocument();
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
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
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
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Descadastrar-se' })).toBeInTheDocument();
  });

  it('não mostra o formulário de inscrição para a criadora', async () => {
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userDanyelle}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    await screen.findByText('Ana Souza');
    expect(screen.getByText('Você criou este grupo e já consta como participante.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Descadastrar-se' })).not.toBeInTheDocument();
  });

  it('permite à organizadora agendar o próximo encontro', async () => {
    vi.mocked(api.criarEvento).mockResolvedValue({
      id: 2,
      titulo: 'Piquenique literário',
      dataHora: '2026-10-04T14:00:00.000Z',
      local: 'Parque Ibirapuera',
      descricao: 'Leitura ao ar livre e lanche compartilhado.',
      createdAt: '2026-08-23T12:00:00.000Z',
    });
    vi.mocked(api.listEventos)
      .mockResolvedValueOnce({
        eventos: [],
        proximo: null,
      })
      .mockResolvedValueOnce({
        eventos: [
          {
            id: 2,
            titulo: 'Piquenique literário',
            dataHora: '2026-10-04T14:00:00.000Z',
            local: 'Parque Ibirapuera',
            descricao: 'Leitura ao ar livre e lanche compartilhado.',
            createdAt: '2026-08-23T12:00:00.000Z',
          },
        ],
        proximo: {
          id: 2,
          titulo: 'Piquenique literário',
          dataHora: '2026-10-04T14:00:00.000Z',
          local: 'Parque Ibirapuera',
          descricao: 'Leitura ao ar livre e lanche compartilhado.',
          createdAt: '2026-08-23T12:00:00.000Z',
        },
      });
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userDanyelle}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    await screen.findByText('Nenhum encontro agendado ainda.');
    await userEvent.type(screen.getByPlaceholderText('Título'), 'Piquenique literário');
    await userEvent.type(screen.getByPlaceholderText('Local'), 'Parque Ibirapuera');
    await userEvent.type(
      screen.getByPlaceholderText('Descrição do encontro'),
      'Leitura ao ar livre e lanche compartilhado.',
    );
    const datetime = document.querySelector('input[type="datetime-local"]') as HTMLInputElement;
    fireEvent.change(datetime, { target: { value: '2026-10-04T11:00' } });
    await userEvent.click(screen.getByRole('button', { name: 'Agendar encontro' }));
    await waitFor(() => expect(api.criarEvento).toHaveBeenCalled());
    expect(await screen.findByText('Piquenique literário')).toBeInTheDocument();
  });

  it('não mostra confirmar inscrição se a usuária já é membro', async () => {
    vi.mocked(api.listMembros).mockResolvedValue({
      total: 2,
      membros: [membroAna, { id: 2, nome: userLucas.nome, email: userLucas.email, createdAt: '2026-08-23T12:00:00.000Z' }],
    });
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userLucas}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    expect(await screen.findByText('Você já faz parte deste grupo.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descadastrar-se' })).toBeInTheDocument();
  });

  it('permite à participante se descadastrar', async () => {
    vi.mocked(api.listMembros).mockResolvedValue({
      total: 2,
      membros: [membroAna, { id: 2, nome: userLucas.nome, email: userLucas.email, createdAt: '2026-08-23T12:00:00.000Z' }],
    });
    vi.mocked(api.descadastrar).mockResolvedValue(undefined);
    const onSaiu = vi.fn();
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userLucas}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={onSaiu}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Descadastrar-se' }));
    await waitFor(() => expect(api.descadastrar).toHaveBeenCalledWith(1));
    expect(onSaiu).toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Confirmar inscrição' })).toBeInTheDocument();
  });

  it('mostra o WhatsApp e permite à organizadora editar o grupo', async () => {
    const onAtualizado = vi.fn();
    vi.mocked(api.update).mockResolvedValue({
      ...grupoLivros,
      nome: 'Clube do Livro Atualizado',
      whatsapp: 'https://chat.whatsapp.com/novo',
    });
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userDanyelle}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={vi.fn()}
        onAtualizado={onAtualizado}
        onError={vi.fn()}
      />,
    );
    expect(await screen.findByRole('link', { name: 'Entrar no grupo do WhatsApp' })).toHaveAttribute(
      'href',
      grupoLivros.whatsapp,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Editar grupo' }));
    const whatsapp = screen.getByPlaceholderText('https://chat.whatsapp.com/...');
    await userEvent.clear(whatsapp);
    await userEvent.type(whatsapp, 'https://chat.whatsapp.com/novo');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(onAtualizado).toHaveBeenCalled();
  });

  it('substitui o encontro anterior ao agendar outro', async () => {
    vi.mocked(api.criarEvento).mockResolvedValue({
      id: 3,
      titulo: 'Clube de outubro',
      dataHora: '2026-10-11T14:00:00.000Z',
      local: 'Biblioteca',
      descricao: 'Novo encontro do mês com leitura coletiva.',
      createdAt: '2026-08-23T12:00:00.000Z',
    });
    vi.mocked(api.listEventos)
      .mockResolvedValueOnce({
        eventos: [
          {
            id: 1,
            titulo: 'Café literário',
            dataHora: '2026-09-06T13:30:00.000Z',
            local: 'Café das Flores',
            descricao: 'Conversa sobre o livro do mês.',
            createdAt: '2026-08-01T12:00:00.000Z',
          },
        ],
        proximo: {
          id: 1,
          titulo: 'Café literário',
          dataHora: '2026-09-06T13:30:00.000Z',
          local: 'Café das Flores',
          descricao: 'Conversa sobre o livro do mês.',
          createdAt: '2026-08-01T12:00:00.000Z',
        },
      })
      .mockResolvedValueOnce({
        eventos: [
          {
            id: 3,
            titulo: 'Clube de outubro',
            dataHora: '2026-10-11T14:00:00.000Z',
            local: 'Biblioteca',
            descricao: 'Novo encontro do mês com leitura coletiva.',
            createdAt: '2026-08-23T12:00:00.000Z',
          },
        ],
        proximo: {
          id: 3,
          titulo: 'Clube de outubro',
          dataHora: '2026-10-11T14:00:00.000Z',
          local: 'Biblioteca',
          descricao: 'Novo encontro do mês com leitura coletiva.',
          createdAt: '2026-08-23T12:00:00.000Z',
        },
      });
    render(
      <GrupoDetailsModal
        grupo={grupoLivros}
        user={userDanyelle}
        onClose={vi.fn()}
        onInscrito={vi.fn()}
        onSaiu={vi.fn()}
        onAtualizado={vi.fn()}
        onError={vi.fn()}
      />,
    );
    expect(await screen.findByText('Café literário')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Título'), 'Clube de outubro');
    await userEvent.type(screen.getByPlaceholderText('Local'), 'Biblioteca');
    await userEvent.type(
      screen.getByPlaceholderText('Descrição do encontro'),
      'Novo encontro do mês com leitura coletiva.',
    );
    fireEvent.change(document.querySelector('input[type="datetime-local"]') as HTMLInputElement, {
      target: { value: '2026-10-11T11:00' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar encontro' }));
    expect(await screen.findByText('Clube de outubro')).toBeInTheDocument();
    expect(screen.queryByText('Café literário')).not.toBeInTheDocument();
  });
});
