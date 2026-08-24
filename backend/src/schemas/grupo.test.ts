import { describe, expect, it } from 'vitest';
import { grupoSchema } from './grupo';
import { grupoValido } from '../test/helpers';

describe('grupoSchema', () => {
  it('aceita os dados obrigatórios de um grupo', () => {
    expect(grupoSchema.safeParse(grupoValido).success).toBe(true);
  });

  it('rejeita nome com menos de 3 caracteres', () => {
    expect(grupoSchema.safeParse({ ...grupoValido, nome: 'AB' }).success).toBe(false);
  });

  it('rejeita uma descrição curta', () => {
    expect(grupoSchema.safeParse({ ...grupoValido, descricao: 'Curta' }).success).toBe(false);
  });

  it('rejeita categoria, cidade ou frequência curtas', () => {
    expect(grupoSchema.safeParse({ ...grupoValido, categoria: 'A' }).success).toBe(false);
    expect(grupoSchema.safeParse({ ...grupoValido, cidade: 'S' }).success).toBe(false);
    expect(grupoSchema.safeParse({ ...grupoValido, frequencia: 'X' }).success).toBe(false);
  });

  it('aceita o grupo sem WhatsApp e grava null', () => {
    const parsed = grupoSchema.parse(grupoValido);
    expect(parsed.whatsapp).toBeNull();
  });

  it('aceita um link de grupo do WhatsApp', () => {
    const parsed = grupoSchema.parse({ ...grupoValido, whatsapp: 'https://chat.whatsapp.com/abc123' });
    expect(parsed.whatsapp).toBe('https://chat.whatsapp.com/abc123');
  });

  it('rejeita um link que não é do WhatsApp', () => {
    expect(grupoSchema.safeParse({ ...grupoValido, whatsapp: 'https://exemplo.com/grupo' }).success).toBe(false);
  });

  it('devolve mensagem string e nunca flatten', () => {
    const parsed = grupoSchema.safeParse({ ...grupoValido, nome: 'AB' });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(typeof parsed.error.issues[0].message).toBe('string');
    }
  });
});
