import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GrupoForm } from './GrupoForm';

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  const [categoria, frequencia] = screen.getAllByRole('combobox');
  await user.type(screen.getByPlaceholderText('Ex.: Clube do Livro'), 'Clube do Livro');
  await user.selectOptions(categoria, 'Livros');
  await user.selectOptions(frequencia, 'Mensal');
  await user.type(screen.getByPlaceholderText('São Paulo'), 'São Paulo');
  await user.type(
    screen.getByPlaceholderText('Conte sobre o objetivo e o perfil do grupo.'),
    'Encontros mensais de literatura.',
  );
}

describe('GrupoForm', () => {
  it('envia os dados do formulário e limpa os campos só se onCreate retornar true', async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    const user = userEvent.setup();
    render(<GrupoForm onCreate={onCreate} />);
    await fillForm(user);
    await user.click(screen.getByRole('button', { name: /cadastrar grupo/i }));

    expect(onCreate).toHaveBeenCalledWith({
      nome: 'Clube do Livro',
      categoria: 'Livros',
      frequencia: 'Mensal',
      cidade: 'São Paulo',
      descricao: 'Encontros mensais de literatura.',
      whatsapp: '',
    });
    expect(screen.getByPlaceholderText('Ex.: Clube do Livro')).toHaveValue('');
  });

  it('não limpa o formulário quando a criação falha', async () => {
    const onCreate = vi.fn().mockResolvedValue(false);
    const user = userEvent.setup();
    render(<GrupoForm onCreate={onCreate} />);
    await fillForm(user);
    await user.click(screen.getByRole('button', { name: /cadastrar grupo/i }));
    expect(screen.getByPlaceholderText('Ex.: Clube do Livro')).toHaveValue('Clube do Livro');
  });
});
