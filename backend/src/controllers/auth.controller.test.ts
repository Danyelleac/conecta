import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockReq, mockRes } from '../test/helpers';

vi.mock('../services/auth.service', () => ({
  cadastrar: vi.fn().mockResolvedValue({
    status: 201,
    body: { id: 1, nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev' },
  }),
  login: vi.fn().mockResolvedValue({
    status: 200,
    body: { id: 1, nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev' },
  }),
}));

import { autenticar, cadastro } from './auth.controller';

describe('auth.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejeita cadastro inválido', async () => {
    const res = mockRes();
    await cadastro(mockReq({ body: { nome: 'A', email: 'x', senha: '1' } }), res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: expect.any(String) });
  });

  it('cadastra com payload válido', async () => {
    const res = mockRes();
    await cadastro(
      mockReq({
        body: { nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev', senha: '123456' },
      }),
      res,
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('rejeita login inválido', async () => {
    const res = mockRes();
    await autenticar(mockReq({ body: { email: 'x', senha: '' } }), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
