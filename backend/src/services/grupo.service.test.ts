import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), create: vi.fn() },
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), delete: vi.fn() },
  membro: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    user = prisma.user;
    grupo = prisma.grupo;
    membro = prisma.membro;
    $transaction = prisma.$transaction;
  },
}));

import {
  createGrupo,
  createMembro,
  deleteGrupo,
  findGrupoById,
  findMembroByEmail,
  grupoInclude,
  listGrupos,
  listMembros,
  membroSelect,
} from './grupo.service';
import { cadastrar, login } from './auth.service';
import { criador, grupoValido, makeGroup, membroAna } from '../test/helpers';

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
      include: grupoInclude,
      orderBy: { createdAt: 'desc' },
    });
  });

  it('repassa o where dos filtros para o Prisma', async () => {
    prisma.grupo.findMany.mockResolvedValue([]);
    const where = { cidade: { contains: 'paulo', mode: 'insensitive' as const } };
    await listGrupos(where);
    expect(prisma.grupo.findMany).toHaveBeenCalledWith({
      where,
      include: grupoInclude,
      orderBy: { createdAt: 'desc' },
    });
  });

  it('busca grupo por id com criador', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    await findGrupoById(10);
    expect(prisma.grupo.findUnique).toHaveBeenCalledWith({
      where: { id: 10 },
      include: grupoInclude,
    });
  });

  it('exclui grupo por id', async () => {
    prisma.grupo.delete.mockResolvedValue(makeGroup());
    await deleteGrupo(10);
    expect(prisma.grupo.delete).toHaveBeenCalledWith({ where: { id: 10 } });
  });

  it('cria grupo associado à criadora e a inscreve como membro', async () => {
    const group = makeGroup({ _count: { membros: 1 } });
    prisma.$transaction.mockImplementation(async (fn: (tx: typeof prisma) => unknown) => fn(prisma));
    prisma.grupo.create.mockResolvedValue(group);
    prisma.membro.create.mockResolvedValue({
      id: 1,
      nome: criador.nome,
      email: criador.email,
      createdAt: new Date(),
    });
    prisma.grupo.findUniqueOrThrow.mockResolvedValue(group);
    await createGrupo(grupoValido, criador);
    expect(prisma.grupo.create).toHaveBeenCalledWith({
      data: { ...grupoValido, criadorId: 1 },
    });
    expect(prisma.membro.create).toHaveBeenCalledWith({
      data: { nome: criador.nome, email: criador.email.toLowerCase(), grupoId: 10 },
    });
  });

  it('lista membros do grupo por createdAt asc', async () => {
    prisma.membro.findMany.mockResolvedValue([membroAna]);
    await listMembros(10);
    expect(prisma.membro.findMany).toHaveBeenCalledWith({
      where: { grupoId: 10 },
      select: membroSelect,
      orderBy: { createdAt: 'asc' },
    });
  });

  it('busca membro pelo e-mail no grupo', async () => {
    prisma.membro.findUnique.mockResolvedValue(membroAna);
    await findMembroByEmail(10, 'ana@conecta.dev');
    expect(prisma.membro.findUnique).toHaveBeenCalledWith({
      where: { grupoId_email: { grupoId: 10, email: 'ana@conecta.dev' } },
      select: membroSelect,
    });
  });

  it('cria membro associado ao grupo', async () => {
    prisma.membro.create.mockResolvedValue(membroAna);
    await createMembro(10, { nome: 'Ana Souza', email: 'ana@conecta.dev' });
    expect(prisma.membro.create).toHaveBeenCalledWith({
      data: { nome: 'Ana Souza', email: 'ana@conecta.dev', grupoId: 10 },
      select: membroSelect,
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
