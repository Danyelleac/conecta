import { describe, expect, it } from 'vitest';
import { membroSchema } from './membro';

describe('membroSchema', () => {
  it('aceita participante válido e normaliza o e-mail', () => {
    const parsed = membroSchema.parse({ nome: ' Ana Souza ', email: 'Ana@Conecta.dev' });
    expect(parsed).toEqual({ nome: 'Ana Souza', email: 'ana@conecta.dev' });
  });

  it('rejeita nome curto e e-mail inválido', () => {
    expect(membroSchema.safeParse({ nome: 'A', email: 'ana@conecta.dev' }).success).toBe(false);
    expect(membroSchema.safeParse({ nome: 'Ana Souza', email: 'invalido' }).success).toBe(false);
  });
});
