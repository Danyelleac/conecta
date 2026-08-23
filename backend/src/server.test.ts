import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const prisma = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), create: vi.fn() },
  grupo: { findMany: vi.fn(), create: vi.fn() },
}));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    user = prisma.user;
    grupo = prisma.grupo;
  },
}));

vi.mock('bcryptjs', () => ({
  hash: vi.fn().mockResolvedValue('hashed-password'),
  compare: vi.fn().mockResolvedValue(true),
}));

import { compare } from 'bcryptjs';
import { app } from './server';
import { criador, grupoValido, makeGroup } from './test/helpers';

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
});
