import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  it('alterna o tema ao clicar', async () => {
    const onToggle = vi.fn();
    render(<ThemeToggle dark onToggle={onToggle} />);
    await userEvent.click(screen.getByLabelText('Alternar tema'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
