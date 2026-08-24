import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App, { savedUser } from './App';
import { grupoLivros, grupoTrilha, userDanyelle, userLucas } from './test/fixtures';

vi.mock('./services/api', () => ({
  api: {
    list: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    listMembros: vi.fn(),
    inscrever: vi.fn(),
    descadastrar: vi.fn(),
    listEventos: vi.fn(),
    criarEvento: vi.fn(),
    update: vi.fn(),
  },
}));

import { api } from './services/api';

describe('savedUser', () => {
  it('lê o usuário salvo no localStorage', () => {
    expect(savedUser()).toBeNull();
    localStorage.setItem('conecta-user', JSON.stringify(userDanyelle));
    expect(savedUser()).toEqual(userDanyelle);
  });
});

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.list).mockResolvedValue([grupoLivros, grupoTrilha]);
    vi.mocked(api.login).mockResolvedValue(userDanyelle);
    vi.mocked(api.remove).mockResolvedValue(undefined);
    vi.mocked(api.listMembros).mockResolvedValue({ total: 0, membros: [] });
    vi.mocked(api.listEventos).mockResolvedValue({ eventos: [], proximo: null });
  });

  it('lista grupos', async () => {
    render(<App />);
    expect(await screen.findByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText('Trilha & Natureza')).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledWith({ cidade: '', categoria: '' });
  });

  it('abre o modal de login e autentica o usuário', async () => {
    render(<App />);
    await screen.findByText('Clube do Livro');
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));
    expect(screen.getByText('Entrar no Conecta')).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText('voce@exemplo.com'), userDanyelle.email);
    await userEvent.type(screen.getByPlaceholderText('Mínimo de 6 caracteres'), '123456');
    const entrarButtons = screen.getAllByRole('button', { name: 'Entrar' });
    await userEvent.click(entrarButtons[entrarButtons.length - 1]);

    await waitFor(() => expect(api.login).toHaveBeenCalled());
    expect(await screen.findByText('Danyelle Amarante')).toBeInTheDocument();
    expect(localStorage.getItem('conecta-user')).toContain(userDanyelle.email);
  });

  it('abre login e não limpa o form se a usuária não estiver autenticada', async () => {
    render(<App />);
    await screen.findByText('Clube do Livro');
    const [categoria, frequencia] = screen.getAllByRole('combobox');
    await userEvent.type(screen.getByPlaceholderText('Ex.: Clube do Livro'), 'Novo Clube');
    await userEvent.selectOptions(categoria, 'Livros');
    await userEvent.selectOptions(frequencia, 'Mensal');
    await userEvent.type(screen.getByPlaceholderText('São Paulo'), 'São Paulo');
    await userEvent.type(
      screen.getByPlaceholderText('Conte sobre o objetivo e o perfil do grupo.'),
      'Encontros mensais de literatura.',
    );
    await userEvent.click(screen.getByRole('button', { name: /cadastrar grupo/i }));
    expect(await screen.findByText('Entrar no Conecta')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ex.: Clube do Livro')).toHaveValue('Novo Clube');
  });

  it('mostra empty sem filtros e empty com filtros', async () => {
    vi.mocked(api.list).mockResolvedValue([]);
    render(<App />);
    expect(await screen.findByText('Nenhum grupo cadastrado ainda.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Filtrar por cidade'), 'xyz');
    expect(await screen.findByText('Nenhum grupo encontrado para esses filtros...')).toBeInTheDocument();
  });

  it('recarrega a lista ao filtrar por categoria', async () => {
    render(<App />);
    await screen.findByText('Clube do Livro');
    await userEvent.click(screen.getByRole('button', { name: 'Corrida' }));
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith({ cidade: '', categoria: 'Corrida' }),
    );
  });

  it('exclui o grupo da criadora sem recarregar a página', async () => {
    localStorage.setItem('conecta-user', JSON.stringify(userDanyelle));
    render(<App />);
    await screen.findByText('Clube do Livro');
    expect(screen.getAllByRole('button', { name: 'Excluir' })).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await userEvent.click(screen.getAllByRole('button', { name: 'Excluir' })[1]);

    await waitFor(() => expect(api.remove).toHaveBeenCalledWith(1));
    expect(screen.queryByText('Clube do Livro')).not.toBeInTheDocument();
    expect(screen.getByText('Trilha & Natureza')).toBeInTheDocument();
  });

  it('inscreve participante e atualiza a contagem no card', async () => {
    localStorage.setItem('conecta-user', JSON.stringify(userLucas));
    vi.mocked(api.inscrever).mockResolvedValue({
      id: 9,
      nome: userLucas.nome,
      email: userLucas.email,
      createdAt: '2026-08-23T12:00:00.000Z',
    });
    render(<App />);
    await screen.findByText('Clube do Livro');
    expect(screen.getByText('2 participantes')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Ver grupo' })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
    await waitFor(() => expect(api.inscrever).toHaveBeenCalled());
    expect(await screen.findByText('Inscrição confirmada! Você agora faz parte do grupo.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirmar inscrição' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descadastrar-se' })).toBeInTheDocument();
    expect(screen.getAllByText('3 participantes').length).toBeGreaterThan(0);
  });
});
