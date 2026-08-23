import { beforeEach, describe, expect, it, vi } from 'vitest';
import { grupoValido, makeGroup, mockReq, mockRes } from '../test/helpers';

const prisma = vi.hoisted(() => ({
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/grupo.service', () => ({
  prisma,
  criadorSelect: { criador: { select: { id: true, nome: true, email: true } } },
  listGrupos: vi.fn(),
  createGrupo: vi.fn(async (data: unknown, criadorId: number) =>
    prisma.grupo.create({ data: { ...(data as object), criadorId } }),
  ),
  findGrupoById: vi.fn(),
  deleteGrupo: vi.fn(),
}));

import { create, list, remove } from './grupo.controller';
import { deleteGrupo, findGrupoById, listGrupos } from '../services/grupo.service';

describe('grupo.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista grupos', async () => {
    const group = makeGroup();
    vi.mocked(listGrupos).mockResolvedValue([group]);
    const res = mockRes();
    await list(mockReq(), res);
    expect(listGrupos).toHaveBeenCalledWith({});
    expect(res.json).toHaveBeenCalledWith([group]);
  });

  it('lista grupos com filtros de cidade e categoria', async () => {
    vi.mocked(listGrupos).mockResolvedValue([]);
    const res = mockRes();
    await list(mockReq({ query: { cidade: '  paulo  ', categoria: 'Corrida' } }), res);
    expect(listGrupos).toHaveBeenCalledWith({
      cidade: { contains: 'paulo', mode: 'insensitive' },
      categoria: { equals: 'Corrida', mode: 'insensitive' },
    });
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

  it('impede excluir grupo sem autenticação', async () => {
    const res = mockRes();
    await remove(mockReq({ params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(deleteGrupo).not.toHaveBeenCalled();
  });

  it('rejeita id inválido na exclusão', async () => {
    const res = mockRes();
    await remove(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: 'abc' } }), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('retorna 404 quando o grupo não existe', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(null);
    const res = mockRes();
    await remove(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '99' } }), res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('retorna 403 quando a usuária não é a criadora', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup({ criadorId: 2 }));
    const res = mockRes();
    await remove(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(deleteGrupo).not.toHaveBeenCalled();
  });

  it('exclui o grupo da criadora com 204', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(deleteGrupo).mockResolvedValue(makeGroup());
    const res = mockRes();
    await remove(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '10' } }), res);
    expect(deleteGrupo).toHaveBeenCalledWith(10);
    expect(res.sendStatus).toHaveBeenCalledWith(204);
  });
});
