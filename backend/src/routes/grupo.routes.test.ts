import { describe, expect, it, vi } from 'vitest';

vi.mock('../controllers/grupo.controller', () => ({
  list: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
  membros: vi.fn(),
  inscrever: vi.fn(),
  descadastrar: vi.fn(),
  eventos: vi.fn(),
  criarEvento: vi.fn(),
  update: vi.fn(),
}));

import { grupoRouter } from './grupo.routes';

function routes() {
  return grupoRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route?.path,
      methods: Object.keys(layer.route?.methods ?? {}),
    }));
}

describe('grupo.routes', () => {
  it('registra listagem, criação, exclusão e membros', async () => {
    expect(routes()).toEqual(
      expect.arrayContaining([
        { path: '/', methods: expect.arrayContaining(['get']) },
        { path: '/', methods: expect.arrayContaining(['post']) },
        { path: '/:id', methods: expect.arrayContaining(['put']) },
        { path: '/:id', methods: expect.arrayContaining(['delete']) },
        { path: '/:id/eventos', methods: expect.arrayContaining(['get']) },
        { path: '/:id/membros', methods: expect.arrayContaining(['delete']) },
        { path: '/:id/eventos', methods: expect.arrayContaining(['post']) },
      ]),
    );
  });
});
