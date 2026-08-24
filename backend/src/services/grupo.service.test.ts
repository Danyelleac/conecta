import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), create: vi.fn() },
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), update: vi.fn(), delete: vi.fn() },
  membro: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  evento: { findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    user = prisma.user;
    grupo = prisma.grupo;
    membro = prisma.membro;
    evento = prisma.evento;
    $transaction = prisma.$transaction;
  },
}));

import {
  createEvento,
  createGrupo,
  createMembro,
  deleteGrupo,
  deleteMembro,
  eventoSelect,
  findGrupoById,
  findMembroByEmail,
  grupoInclude,
  listEventos,
  listGrupos,
  listMembros,
  membroSelect,
  proximoEvento,
  updateGrupo,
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

  it('atualiza os dados do grupo', async () => {
    const group = makeGroup({ whatsapp: 'https://chat.whatsapp.com/abc' });
    prisma.grupo.update.mockResolvedValue(group);
    await updateGrupo(10, { ...grupoValido, whatsapp: 'https://chat.whatsapp.com/abc' });
    expect(prisma.grupo.update).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { ...grupoValido, whatsapp: 'https://chat.whatsapp.com/abc' },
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

  it('remove membro pelo e-mail do grupo', async () => {
    prisma.membro.delete.mockResolvedValue(membroAna);
    await deleteMembro(10, 'lucas@conecta.dev');
    expect(prisma.membro.delete).toHaveBeenCalledWith({
      where: { grupoId_email: { grupoId: 10, email: 'lucas@conecta.dev' } },
    });
  });

  it('lista eventos por dataHora asc', async () => {
    prisma.evento.findMany.mockResolvedValue([]);
    await listEventos(10);
    expect(prisma.evento.findMany).toHaveBeenCalledWith({
      where: { grupoId: 10 },
      select: eventoSelect,
      orderBy: { dataHora: 'asc' },
    });
  });

  it('escolhe o próximo encontro futuro', () => {
    const passado = { dataHora: new Date('2020-01-01T10:00:00.000Z') };
    const futuro = { dataHora: new Date('2030-01-01T10:00:00.000Z') };
    expect(proximoEvento([passado, futuro], new Date('2026-08-23T12:00:00.000Z'))).toEqual(futuro);
  });

  it('substitui o encontro anterior ao criar um novo', async () => {
    const data = {
      titulo: 'Café literário',
      dataHora: new Date('2026-09-06T10:30:00.000Z'),
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
    };
    prisma.$transaction.mockImplementation(async (fn: (tx: typeof prisma) => unknown) => fn(prisma));
    prisma.evento.deleteMany.mockResolvedValue({ count: 1 });
    prisma.evento.create.mockResolvedValue({ id: 2, ...data, createdAt: new Date() });
    await createEvento(10, data);
    expect(prisma.evento.deleteMany).toHaveBeenCalledWith({ where: { grupoId: 10 } });
    expect(prisma.evento.create).toHaveBeenCalledWith({
      data: { ...data, grupoId: 10 },
      select: eventoSelect,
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
