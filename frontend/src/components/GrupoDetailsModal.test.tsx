import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GrupoDetailsModal } from './GrupoDetailsModal';
import { grupoLivros } from '../test/fixtures';

describe('GrupoDetailsModal', () => {
  it('mostra os dados públicos do grupo e fecha', async () => {
    const onClose = vi.fn();
    render(<GrupoDetailsModal grupo={grupoLivros} onClose={onClose} />);
    expect(screen.getByText('Clube do Livro')).toBeInTheDocument();
    expect(screen.getByText(/Danyelle Amarante/)).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Fechar'));
    expect(onClose).toHaveBeenCalled();
  });
});
