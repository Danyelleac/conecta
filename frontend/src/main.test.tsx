import { describe, expect, it, vi } from 'vitest';

const render = vi.fn();
const createRoot = vi.fn(() => ({ render }));

vi.mock('react-dom/client', () => ({
  default: { createRoot },
  createRoot,
}));

vi.mock('./App', () => ({
  default: () => null,
}));

vi.mock('./index.css', () => ({}));

describe('main', () => {
  it('monta o App na raiz da página', async () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);

    await import('./main');

    expect(createRoot).toHaveBeenCalledWith(root);
    expect(render).toHaveBeenCalled();
  });
});
