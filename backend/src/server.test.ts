import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const prisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), create: vi.fn() },
  grupo: { findMany: vi.fn(), create: vi.fn(), findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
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

vi.mock('bcryptjs', () => ({
  hash: vi.fn().mockResolvedValue('hashed-password'),
  compare: vi.fn().mockResolvedValue(true),
}));

import { compare } from 'bcryptjs';
import { app } from './server';
import { criador, grupoValido, makeGroup, membroAna } from './test/helpers';

describe('server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.grupo.findMany.mockResolvedValue([]);
  });

  it('responde o health check', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('expõe o spec OpenAPI', async () => {
    const response = await request(app).get('/docs.json');
    expect(response.status).toBe(200);
    expect(response.body.info.title).toBe('Conecta API');
  });

  it('valida o cadastro', async () => {
    const response = await request(app).post('/auth/cadastro').send({
      nome: 'A',
      email: 'invalido',
      senha: '1',
    });
    expect(response.status).toBe(400);
    expect(typeof response.body.error).toBe('string');
  });

  it('cria uma usuária nova', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      ...criador,
      id: 4,
      email: 'nova@conecta.dev',
      senhaHash: 'hashed-password',
    });

    const response = await request(app).post('/auth/cadastro').send({
      nome: criador.nome,
      email: 'nova@conecta.dev',
      senha: '123456',
    });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe('nova@conecta.dev');
  });

  it('impede cadastro com e-mail duplicado', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    const response = await request(app).post('/auth/cadastro').send({
      nome: criador.nome,
      email: criador.email,
      senha: '123456',
    });
    expect(response.status).toBe(409);
  });

  it('autentica um login válido', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...criador, senhaHash: 'hashed-password' });
    const response = await request(app).post('/auth/login').send({
      email: criador.email,
      senha: '123456',
    });
    expect(response.status).toBe(200);
    expect(response.body.email).toBe(criador.email);
  });

  it('rejeita senha incorreta', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...criador, senhaHash: 'hashed-password' });
    vi.mocked(compare).mockResolvedValueOnce(false);
    const response = await request(app).post('/auth/login').send({
      email: criador.email,
      senha: 'errada',
    });
    expect(response.status).toBe(401);
  });

  it('lista grupos', async () => {
    prisma.grupo.findMany.mockResolvedValue([makeGroup()]);
    const response = await request(app).get('/grupos');
    expect(response.status).toBe(200);
    expect(response.body[0].nome).toBe(grupoValido.nome);
  });

  it('impede criar grupo sem x-user-id', async () => {
    const response = await request(app).post('/grupos').send(grupoValido);
    expect(response.status).toBe(401);
  });

  it('filtra grupos por cidade e categoria na query', async () => {
    prisma.grupo.findMany.mockResolvedValue([]);
    const response = await request(app).get('/grupos').query({ cidade: 'paulo', categoria: 'Livros' });
    expect(response.status).toBe(200);
    expect(prisma.grupo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          cidade: { contains: 'paulo', mode: 'insensitive' },
          categoria: { equals: 'Livros', mode: 'insensitive' },
        },
      }),
    );
  });

  it('impede excluir grupo sem x-user-id', async () => {
    const response = await request(app).delete('/grupos/10');
    expect(response.status).toBe(401);
  });

  it('retorna 404 ao excluir grupo inexistente', async () => {
    prisma.grupo.findUnique.mockResolvedValue(null);
    const response = await request(app).delete('/grupos/99').set('x-user-id', '1');
    expect(response.status).toBe(404);
  });

  it('retorna 403 se quem exclui não é a criadora', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup({ criadorId: 2 }));
    const response = await request(app).delete('/grupos/10').set('x-user-id', '1');
    expect(response.status).toBe(403);
  });

  it('exclui o grupo da criadora com 204', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.grupo.delete.mockResolvedValue(makeGroup());
    const response = await request(app).delete('/grupos/10').set('x-user-id', '1');
    expect(response.status).toBe(204);
    expect(response.text).toBe('');
  });

  it('retorna 404 ao listar membros de grupo inexistente', async () => {
    prisma.grupo.findUnique.mockResolvedValue(null);
    const response = await request(app).get('/grupos/99/membros');
    expect(response.status).toBe(404);
  });

  it('lista membros do grupo', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.membro.findMany.mockResolvedValue([membroAna]);
    const response = await request(app).get('/grupos/10/membros');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      total: 1,
      membros: [JSON.parse(JSON.stringify(membroAna))],
    });
  });

  it('rejeita inscrição sem nome/e-mail válidos', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    const response = await request(app).post('/grupos/10/membros').send({ nome: 'A', email: 'x' });
    expect(response.status).toBe(400);
  });

  it('inscreve participante no grupo', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.membro.findUnique.mockResolvedValue(null);
    prisma.membro.create.mockResolvedValue(membroAna);
    const response = await request(app)
      .post('/grupos/10/membros')
      .send({ nome: 'Ana Souza', email: 'ana@conecta.dev' });
    expect(response.status).toBe(201);
    expect(response.body.email).toBe('ana@conecta.dev');
  });

  it('remove inscrição da participante autenticada', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup({ criadorId: 1 }));
    prisma.user.findUnique.mockResolvedValue({ id: 2, nome: 'Lucas Lima', email: 'lucas@conecta.dev' });
    prisma.membro.findUnique.mockResolvedValue({
      ...membroAna,
      nome: 'Lucas Lima',
      email: 'lucas@conecta.dev',
    });
    prisma.membro.delete.mockResolvedValue({});
    const response = await request(app).delete('/grupos/10/membros').set('x-user-id', '2');
    expect(response.status).toBe(204);
  });

  it('lista eventos do grupo', async () => {
    const encontro = {
      id: 1,
      titulo: 'Café literário',
      dataHora: new Date('2026-09-06T10:30:00.000Z'),
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
      createdAt: new Date('2026-08-01T12:00:00.000Z'),
    };
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.evento.findMany.mockResolvedValue([encontro]);
    const response = await request(app).get('/grupos/10/eventos');
    expect(response.status).toBe(200);
    expect(response.body.proximo.titulo).toBe('Café literário');
  });

  it('impede agendar encontro sem x-user-id', async () => {
    const response = await request(app).post('/grupos/10/eventos').send({
      titulo: 'Café literário',
      dataHora: '2026-09-06T10:30',
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
    });
    expect(response.status).toBe(401);
  });

  it('agenda encontro da organizadora e substitui o anterior', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.$transaction.mockImplementation(async (fn: (tx: typeof prisma) => unknown) => fn(prisma));
    prisma.evento.deleteMany.mockResolvedValue({ count: 1 });
    prisma.evento.create.mockResolvedValue({
      id: 2,
      titulo: 'Café literário',
      dataHora: new Date('2026-09-06T10:30:00.000Z'),
      local: 'Café das Flores',
      descricao: 'Conversa sobre o livro do mês.',
      createdAt: new Date('2026-08-01T12:00:00.000Z'),
    });
    const response = await request(app)
      .post('/grupos/10/eventos')
      .set('x-user-id', '1')
      .send({
        titulo: 'Café literário',
        dataHora: '2026-09-06T10:30',
        local: 'Café das Flores',
        descricao: 'Conversa sobre o livro do mês.',
      });
    expect(response.status).toBe(201);
    expect(prisma.evento.deleteMany).toHaveBeenCalledWith({ where: { grupoId: 10 } });
    expect(response.body.titulo).toBe('Café literário');
  });

  it('atualiza o grupo da criadora', async () => {
    prisma.grupo.findUnique.mockResolvedValue(makeGroup());
    prisma.grupo.update.mockResolvedValue(makeGroup({ nome: 'Clube atualizado' }));
    const response = await request(app)
      .put('/grupos/10')
      .set('x-user-id', '1')
      .send({ ...grupoValido, nome: 'Clube atualizado', whatsapp: 'https://chat.whatsapp.com/abc' });
    expect(response.status).toBe(200);
    expect(response.body.nome).toBe('Clube atualizado');
  });
});
