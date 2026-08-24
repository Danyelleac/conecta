import type { Request, Response } from 'express';
import { vi } from 'vitest';

export const grupoValido = {
  nome: 'Clube de Leitura',
  categoria: 'Livros',
  cidade: 'São Paulo',
  frequencia: 'Mensal',
  descricao: 'Encontros mensais para conversar sobre literatura.',
};

export const criador = { id: 1, nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev' };

export const membroAna = {
  id: 1,
  nome: 'Ana Souza',
  email: 'ana@conecta.dev',
  createdAt: new Date('2026-08-20T12:00:00.000Z'),
};

export function makeGroup(overrides: Record<string, unknown> = {}) {
  return {
    id: 10,
    ...grupoValido,
    criadorId: 1,
    criador,
    createdAt: new Date('2026-08-01T12:00:00.000Z'),
    _count: { membros: 0 },
    ...overrides,
  };
}

export function mockReq(overrides: Partial<Request> & Record<string, unknown> = {}) {
  return {
    header: vi.fn().mockReturnValue(undefined),
    body: {},
    params: {},
    query: {},
    ...overrides,
  } as unknown as Request;
}

export function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    sendStatus: vi.fn().mockReturnThis(),
  };
  return res as unknown as Response & typeof res;
}
