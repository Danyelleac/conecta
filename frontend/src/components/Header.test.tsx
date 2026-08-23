import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Header } from './Header';
import { userDanyelle } from '../test/fixtures';

describe('Header', () => {
  it('mostra o total de grupos e o botão de entrar quando não há usuário', async () => {
    const onLogin = vi.fn();
    render(
      <Header user={null} dark count={3} onTheme={vi.fn()} onLogin={onLogin} onLogout={vi.fn()} />,
    );

    expect(screen.getByText('Conecta')).toBeInTheDocument();
    expect(screen.getByText(/3 grupos/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /entrar/i }));
    expect(onLogin).toHaveBeenCalled();
  });

  it('mostra o perfil e permite sair', async () => {
    const onLogout = vi.fn();
    render(
      <Header
        user={userDanyelle}
        dark={false}
        count={1}
        onTheme={vi.fn()}
        onLogin={vi.fn()}
        onLogout={onLogout}
      />,
    );

    expect(screen.getByText('Danyelle Amarante')).toBeInTheDocument();
    await userEvent.click(screen.getByTitle('Sair'));
    expect(onLogout).toHaveBeenCalled();
  });
});
