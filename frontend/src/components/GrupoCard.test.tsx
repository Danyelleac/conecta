import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { categoryCover, GrupoCard } from './GrupoCard';
import { grupoLivros } from '../test/fixtures';

describe('GrupoCard', () => {
  it('mapeia ícones por categoria', () => {
    expect(categoryCover.Livros).toBe('📚');
    expect(categoryCover.Trilha).toBe('🥾');
  });

  it('exibe nome e cidade', () => {
    render(<GrupoCard grupo={grupoLivros} onOpen={vi.fn()} />);
    expect(screen.getByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText('São Paulo')).toBeInTheDocument();
    expect(screen.getByText('2 participantes')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
  });

  it('mostra Excluir apenas para a criadora', async () => {
    const onDelete = vi.fn();
    render(<GrupoCard grupo={grupoLivros} onOpen={vi.fn()} canDelete onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onDelete).toHaveBeenCalled();
  });

  it('abre o grupo pelo card e pelo botão', async () => {
    const onOpen = vi.fn();
    render(<GrupoCard grupo={{ ...grupoLivros, categoria: 'Outros' }} onOpen={onOpen} />);
    expect(screen.getByText('✨')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Clube do Livro'));
    await userEvent.click(screen.getByRole('button', { name: 'Ver grupo' }));
    expect(onOpen).toHaveBeenCalledTimes(2);
  });
});
