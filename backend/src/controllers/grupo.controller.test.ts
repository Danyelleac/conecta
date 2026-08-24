import { beforeEach, describe, expect, it, vi } from 'vitest';
import { grupoValido, makeGroup, membroAna, mockReq, mockRes, criador } from '../test/helpers';

const prisma = vi.hoisted(() => ({
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
}));

vi.mock('../services/grupo.service', () => ({
  prisma,
  grupoInclude: {
    criador: { select: { id: true, nome: true, email: true } },
    _count: { select: { membros: true } },
  },
  criadorSelect: {
    criador: { select: { id: true, nome: true, email: true } },
    _count: { select: { membros: true } },
  },
  listGrupos: vi.fn(),
  createGrupo: vi.fn(async (data: unknown, criador: { id: number }) =>
    prisma.grupo.create({ data: { ...(data as object), criadorId: criador.id } }),
  ),
  findGrupoById: vi.fn(),
  findUserById: vi.fn(),
  deleteGrupo: vi.fn(),
  listMembros: vi.fn(),
  findMembroByEmail: vi.fn(),
  createMembro: vi.fn(),
  deleteMembro: vi.fn(),
  listEventos: vi.fn(),
  proximoEvento: vi.fn((eventos: { dataHora: Date }[]) => eventos[0] ?? null),
  createEvento: vi.fn(),
  updateGrupo: vi.fn(),
}));

import { create, criarEvento, descadastrar, eventos, inscrever, list, membros, remove, update } from './grupo.controller';
import {
  createEvento,
  createMembro,
  deleteGrupo,
  deleteMembro,
  findGrupoById,
  findMembroByEmail,
  findUserById,
  listEventos,
  listGrupos,
  listMembros,
  updateGrupo,
} from '../services/grupo.service';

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
    vi.mocked(findUserById).mockResolvedValue(criador);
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

  it('lista membros do grupo', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(listMembros).mockResolvedValue([membroAna]);
    const res = mockRes();
    await membros(mockReq({ params: { id: '10' } }), res);
    expect(res.json).toHaveBeenCalledWith({ total: 1, membros: [membroAna] });
  });

  it('retorna 404 ao listar membros de grupo inexistente', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(null);
    const res = mockRes();
    await membros(mockReq({ params: { id: '99' } }), res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(listMembros).not.toHaveBeenCalled();
  });

  it('rejeita inscrição com payload inválido', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    const res = mockRes();
    await inscrever(mockReq({ params: { id: '10' }, body: { nome: 'A', email: 'invalido' } }), res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(createMembro).not.toHaveBeenCalled();
  });

  it('impede e-mail duplicado no mesmo grupo', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(findMembroByEmail).mockResolvedValue(membroAna);
    const res = mockRes();
    await inscrever(
      mockReq({ params: { id: '10' }, body: { nome: 'Ana Souza', email: 'ana@conecta.dev' } }),
      res,
    );
    expect(res.status).toHaveBeenCalledWith(409);
    expect(createMembro).not.toHaveBeenCalled();
  });

  it('impede a criadora de se inscrever no próprio grupo', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    const res = mockRes();
    await inscrever(
      mockReq({ params: { id: '10' }, body: { nome: criador.nome, email: criador.email } }),
      res,
    );
    expect(res.status).toHaveBeenCalledWith(409);
    expect(createMembro).not.toHaveBeenCalled();
  });

  it('inscreve participante no grupo', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(findMembroByEmail).mockResolvedValue(null);
    vi.mocked(createMembro).mockResolvedValue(membroAna);
    const res = mockRes();
    await inscrever(
      mockReq({ params: { id: '10' }, body: { nome: 'Ana Souza', email: 'Ana@conecta.dev' } }),
      res,
    );
    expect(createMembro).toHaveBeenCalledWith(10, { nome: 'Ana Souza', email: 'ana@conecta.dev' });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(membroAna);
  });

  it('impede sair do grupo sem autenticação', async () => {
    const res = mockRes();
    await descadastrar(mockReq({ params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(deleteMembro).not.toHaveBeenCalled();
  });

  it('impede a organizadora de sair do próprio grupo', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    const res = mockRes();
    await descadastrar(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(deleteMembro).not.toHaveBeenCalled();
  });

  it('remove a inscrição da participante', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup({ criadorId: 1 }));
    vi.mocked(findUserById).mockResolvedValue({ id: 2, nome: 'Lucas Lima', email: 'lucas@conecta.dev' });
    vi.mocked(findMembroByEmail).mockResolvedValue({
      ...membroAna,
      nome: 'Lucas Lima',
      email: 'lucas@conecta.dev',
    });
    const res = mockRes();
    await descadastrar(mockReq({ header: vi.fn().mockReturnValue('2'), params: { id: '10' } }), res);
    expect(deleteMembro).toHaveBeenCalledWith(10, 'lucas@conecta.dev');
    expect(res.sendStatus).toHaveBeenCalledWith(204);
  });

  it('lista eventos e o próximo encontro', async () => {
    const encontro = {
      id: 1,
      titulo: 'Café literário',
      dataHora: new Date('2026-09-06T10:30:00.000Z'),
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
      createdAt: new Date('2026-08-01T12:00:00.000Z'),
    };
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(listEventos).mockResolvedValue([encontro]);
    const res = mockRes();
    await eventos(mockReq({ params: { id: '10' } }), res);
    expect(res.json).toHaveBeenCalledWith({ eventos: [encontro], proximo: encontro });
  });

  it('impede agendar encontro sem autenticação', async () => {
    const res = mockRes();
    await criarEvento(mockReq({ params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(createEvento).not.toHaveBeenCalled();
  });

  it('impede quem não é organizadora de agendar', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup({ criadorId: 2 }));
    const res = mockRes();
    await criarEvento(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '10' } }), res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(createEvento).not.toHaveBeenCalled();
  });

  it('agenda encontro da organizadora', async () => {
    const encontro = {
      id: 1,
      titulo: 'Café literário',
      dataHora: new Date('2026-09-06T10:30:00.000Z'),
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
      createdAt: new Date('2026-08-01T12:00:00.000Z'),
    };
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(createEvento).mockResolvedValue(encontro);
    const res = mockRes();
    await criarEvento(
      mockReq({
        header: vi.fn().mockReturnValue('1'),
        params: { id: '10' },
        body: {
          titulo: 'Café literário',
          dataHora: '2026-09-06T10:30',
          local: 'Café das Flores',
          descricao: 'Conversa sobre o livro do mês.',
        },
      }),
      res,
    );
    expect(createEvento).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('impede editar grupo de outra pessoa', async () => {
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup({ criadorId: 2 }));
    const res = mockRes();
    await update(mockReq({ header: vi.fn().mockReturnValue('1'), params: { id: '10' }, body: grupoValido }), res);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(updateGrupo).not.toHaveBeenCalled();
  });

  it('atualiza o grupo da criadora', async () => {
    const atualizado = makeGroup({ nome: 'Clube atualizado', whatsapp: 'https://chat.whatsapp.com/abc' });
    vi.mocked(findGrupoById).mockResolvedValue(makeGroup());
    vi.mocked(updateGrupo).mockResolvedValue(atualizado);
    const res = mockRes();
    await update(
      mockReq({
        header: vi.fn().mockReturnValue('1'),
        params: { id: '10' },
        body: { ...grupoValido, nome: 'Clube atualizado', whatsapp: 'https://chat.whatsapp.com/abc' },
      }),
      res,
    );
    expect(updateGrupo).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(atualizado);
  });
});
