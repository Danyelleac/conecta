import { describe, expect, it } from 'vitest';
import { cadastroSchema, loginSchema, publicUser, zodError } from './auth';

describe('cadastroSchema', () => {
  it('aceita um cadastro válido', () => {
    expect(
      cadastroSchema.safeParse({
        nome: 'Danyelle',
        email: 'danyelle@conecta.dev',
        senha: '123456',
      }).success,
    ).toBe(true);
  });

  it('rejeita nome curto, e-mail inválido e senha curta', () => {
    expect(
      cadastroSchema.safeParse({ nome: 'A', email: 'danyelle@conecta.dev', senha: '123456' }).success,
    ).toBe(false);
    expect(
      cadastroSchema.safeParse({ nome: 'Danyelle', email: 'invalido', senha: '123456' }).success,
    ).toBe(false);
    expect(
      cadastroSchema.safeParse({ nome: 'Danyelle', email: 'danyelle@conecta.dev', senha: '123' })
        .success,
    ).toBe(false);
  });
});

describe('loginSchema', () => {
  it('aceita um login válido', () => {
    expect(loginSchema.safeParse({ email: 'danyelle@conecta.dev', senha: '123456' }).success).toBe(
      true,
    );
  });

  it('rejeita e-mail ou senha vazios', () => {
    expect(loginSchema.safeParse({ email: 'invalido', senha: '123456' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'danyelle@conecta.dev', senha: '' }).success).toBe(false);
  });
});

describe('publicUser e zodError', () => {
  it('devolve só id, nome e email', () => {
    expect(publicUser({ id: 1, nome: 'Danyelle Amarante', email: 'danyelle@conecta.dev' })).toEqual({
      id: 1,
      nome: 'Danyelle Amarante',
      email: 'danyelle@conecta.dev',
    });
  });

  it('extrai a primeira mensagem do Zod como string', () => {
    const parsed = cadastroSchema.safeParse({ nome: 'A', email: 'x', senha: '1' });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(typeof zodError(parsed.error)).toBe('string');
    }
  });
});
