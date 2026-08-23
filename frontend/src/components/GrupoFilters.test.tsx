import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GrupoFilters } from './GrupoFilters';

describe('GrupoFilters', () => {
  it('atualiza a cidade e escolhe categoria', async () => {
    const onCidade = vi.fn();
    const onCategoria = vi.fn();
    render(
      <GrupoFilters cidade="" categoria="" onCidade={onCidade} onCategoria={onCategoria} />,
    );

    await userEvent.type(screen.getByLabelText('Filtrar por cidade'), 'paulo');
    expect(onCidade).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Livros' }));
    expect(onCategoria).toHaveBeenCalledWith('Livros');

    await userEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(onCategoria).toHaveBeenCalledWith('');
  });
});
