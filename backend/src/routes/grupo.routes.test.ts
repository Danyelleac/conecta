import { describe, expect, it, vi } from 'vitest';

vi.mock('../controllers/grupo.controller', () => ({
  list: vi.fn(),
  create: vi.fn(),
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
  it('registra listagem e criação', () => {
    expect(routes()).toEqual(
      expect.arrayContaining([
        { path: '/', methods: expect.arrayContaining(['get']) },
        { path: '/', methods: expect.arrayContaining(['post']) },
      ]),
    );
  });
});
