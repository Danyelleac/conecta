import { beforeEach, describe, expect, it, vi } from 'vitest';
import { grupoValido, makeGroup, mockReq, mockRes } from '../test/helpers';

const prisma = vi.hoisted(() => ({
  grupo: { findMany: vi.fn(), create: vi.fn() },
}));

vi.mock('../services/grupo.service', () => ({
  prisma,
  criadorSelect: { criador: { select: { id: true, nome: true, email: true } } },
  listGrupos: vi.fn(async () => prisma.grupo.findMany()),
  createGrupo: vi.fn(async (data: unknown, criadorId: number) =>
    prisma.grupo.create({ data: { ...(data as object), criadorId } }),
  ),
}));

import { create, list } from './grupo.controller';

describe('grupo.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista grupos', async () => {
    const group = makeGroup();
    prisma.grupo.findMany.mockResolvedValue([group]);
    const res = mockRes();
    await list(mockReq(), res);
    expect(res.json).toHaveBeenCalledWith([group]);
  });

  it('impede criar grupo sem usuário autenticado', async () => {
    const res = mockRes();
    await create(mockReq(), res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(prisma.grupo.create).not.toHaveBeenCalled();
  });

  it('rejeita criação com payload inválido', async () => {
    const res = mockRes();
    await create(
      mockReq({
        header: vi.fn().mockReturnValue('1'),
        body: { ...grupoValido, descricao: 'curta' },
      }),
      res,
    );
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: expect.any(String) }));
    expect(prisma.grupo.create).not.toHaveBeenCalled();
  });

  it('cria grupo quando a usuária está autenticada', async () => {
    const group = makeGroup();
    prisma.grupo.create.mockResolvedValue(group);
    const res = mockRes();
    await create(mockReq({ header: vi.fn().mockReturnValue('1'), body: grupoValido }), res);
    expect(prisma.grupo.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
