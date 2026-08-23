import { describe, expect, it, vi } from 'vitest';

vi.mock('../controllers/auth.controller', () => ({
  cadastro: vi.fn(),
  autenticar: vi.fn(),
}));

import { authRouter } from './auth.routes';

describe('auth.routes', () => {
  it('registra cadastro e login', () => {
    const routes = authRouter.stack
      .filter((layer) => layer.route)
      .map((layer) => ({
        path: layer.route?.path,
        methods: Object.keys(layer.route?.methods ?? {}),
      }));

    expect(routes).toEqual(
      expect.arrayContaining([
        { path: '/cadastro', methods: expect.arrayContaining(['post']) },
        { path: '/login', methods: expect.arrayContaining(['post']) },
      ]),
    );
  });
});
