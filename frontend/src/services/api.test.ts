import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';
import { grupoLivros, userDanyelle } from '../test/fixtures';

function jsonResponse(data: unknown, status = 200) {
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('api', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    localStorage.clear();
  });

  it('lista grupos na API padrão', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse([grupoLivros]));
    await expect(api.list()).resolves.toEqual([grupoLivros]);
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3001/grupos',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    );
  });

  it('envia cidade e categoria na query da listagem', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse([]));
    await api.list({ cidade: '  paulo  ', categoria: 'Livros' });
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3001/grupos?cidade=paulo&categoria=Livros',
      expect.any(Object),
    );
  });

  it('exclui grupo e trata 204 sem JSON', async () => {
    localStorage.setItem('conecta-user', JSON.stringify(userDanyelle));
    vi.mocked(fetch).mockResolvedValue(jsonResponse(null, 204));
    await expect(api.remove(1)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3001/grupos/1',
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({ 'x-user-id': '1' }),
      }),
    );
  });

  it('envia o x-user-id quando há usuário salvo', async () => {
    localStorage.setItem('conecta-user', JSON.stringify(userDanyelle));
    vi.mocked(fetch).mockResolvedValue(jsonResponse(grupoLivros, 201));
    await api.create({
      nome: grupoLivros.nome,
      categoria: grupoLivros.categoria,
      cidade: grupoLivros.cidade,
      frequencia: grupoLivros.frequencia,
      descricao: grupoLivros.descricao,
    });
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3001/grupos',
      expect.objectContaining({
        headers: expect.objectContaining({ 'x-user-id': '1' }),
      }),
    );
  });

  it('faz login e cadastro', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse(userDanyelle));
    await api.login({ email: userDanyelle.email, senha: '123456' });
    await api.register({ nome: userDanyelle.nome, email: userDanyelle.email, senha: '123456' });
    expect(vi.mocked(fetch).mock.calls.map((call) => call[0])).toEqual([
      'http://localhost:3001/auth/login',
      'http://localhost:3001/auth/cadastro',
    ]);
  });

  it('lança o erro retornado pela API', async () => {
    vi.mocked(fetch).mockResolvedValue(jsonResponse({ error: 'E-mail ou senha incorretos.' }, 401));
    await expect(api.login({ email: 'a@a.com', senha: '123456' })).rejects.toThrow(
      'E-mail ou senha incorretos.',
    );
  });

  it('extrai a primeira mensagem de um flatten do Zod', async () => {
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse({ error: { fieldErrors: { nome: ['O nome deve ter pelo menos 3 caracteres.'] } } }, 400),
    );
    await expect(api.list()).rejects.toThrow('O nome deve ter pelo menos 3 caracteres.');
  });

  it('lista e inscreve membros do grupo', async () => {
    const membro = {
      id: 1,
      nome: 'Ana Souza',
      email: 'ana@conecta.dev',
      createdAt: '2026-08-20T12:00:00.000Z',
    };
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ total: 1, membros: [membro] }));
    await expect(api.listMembros(1)).resolves.toEqual({ total: 1, membros: [membro] });
    expect(fetch).toHaveBeenCalledWith('http://localhost:3001/grupos/1/membros', expect.any(Object));

    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse(membro, 201));
    await expect(api.inscrever(1, { nome: 'Ana Souza', email: 'ana@conecta.dev' })).resolves.toEqual(membro);
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3001/grupos/1/membros',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
