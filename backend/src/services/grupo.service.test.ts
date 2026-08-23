import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), create: vi.fn() },
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
}));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    user = prisma.user;
    grupo = prisma.grupo;
  },
}));

import { createGrupo, criadorSelect, deleteGrupo, findGrupoById, listGrupos } from './grupo.service';
import { cadastrar, login } from './auth.service';
import { criador, grupoValido, makeGroup } from '../test/helpers';

vi.mock('bcryptjs', () => ({
  hash: vi.fn().mockResolvedValue('hashed'),
  compare: vi.fn().mockResolvedValue(true),
}));

import { compare } from 'bcryptjs';

describe('grupo.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista grupos com criador e ordem createdAt desc', async () => {
    prisma.grupo.findMany.mockResolvedValue([makeGroup()]);
    await listGrupos();
    expect(prisma.grupo.findMany).toHaveBeenCalledWith({
      where: {},
      include: criadorSelect,
      orderBy: { createdAt: 'desc' },
    });
  });

  it('repassa o where dos filtros para o Prisma', async () => {
    prisma.grupo.findMany.mockResolvedValue([]);
    const where = { cidade: { contains: 'paulo', mode: 'insensitive' as const } };
    await listGrupos(where);
    expect(prisma.grupo.findMany).toHaveBeenCalledWith({
      where,
      include: criadorSelect,
      orderBy: { createdAt: 'desc' },
    });
  });

  it('busca grupo por id com criador', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    await findGrupoById(10);
    expect(prisma.grupo.findUnique).toHaveBeenCalledWith({
      where: { id: 10 },
      include: criadorSelect,
    });
  });

  it('exclui grupo por id', async () => {
    prisma.grupo.delete.mockResolvedValue(makeGroup());
    await deleteGrupo(10);
    expect(prisma.grupo.delete).toHaveBeenCalledWith({ where: { id: 10 } });
  });

  it('cria grupo associado à criadora', async () => {
    prisma.grupo.create.mockResolvedValue(makeGroup());
    await createGrupo(grupoValido, 1);
    expect(prisma.grupo.create).toHaveBeenCalledWith({
      data: { ...grupoValido, criadorId: 1 },
      include: criadorSelect,
    });
  });
});

describe('auth.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('impede cadastro com e-mail duplicado', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    const result = await cadastrar('Danyelle', 'danyelle@conecta.dev', '123456');
    expect(result.status).toBe(409);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('cria usuária nova', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({ ...criador, senhaHash: 'hashed' });
    const result = await cadastrar(criador.nome, criador.email, '123456');
    expect(result.status).toBe(201);
    expect(result.body).toEqual(criador);
  });

  it('rejeita login inválido', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...criador, senhaHash: 'hashed' });
    vi.mocked(compare).mockResolvedValueOnce(false);
    const result = await login(criador.email, 'errada');
    expect(result.status).toBe(401);
  });
});
