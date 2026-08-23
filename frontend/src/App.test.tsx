import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App, { savedUser } from './App';
import { grupoLivros, grupoTrilha, userDanyelle } from './test/fixtures';

vi.mock('./services/api', () => ({
  api: {
    list: vi.fn(),
    create: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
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
    vi.mocked(api.list).mockResolvedValue([grupoLivros, grupoTrilha]);
    vi.mocked(api.login).mockResolvedValue(userDanyelle);
  });

  it('lista grupos', async () => {
    render(<App />);
    expect(await screen.findByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText('Trilha & Natureza')).toBeInTheDocument();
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
});
