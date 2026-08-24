import { describe, expect, it } from 'vitest';
import { eventoSchema } from './evento';

describe('eventoSchema', () => {
  it('aceita encontro válido e converte dataHora', () => {
    const parsed = eventoSchema.parse({
      titulo: 'Clube de setembro',
      dataHora: '2026-09-06T10:30',
      local: 'Café das Flores, Centro',
      descricao: 'Conversa sobre o livro do mês e café da manhã.',
    });
    expect(parsed.titulo).toBe('Clube de setembro');
    expect(parsed.dataHora).toBeInstanceOf(Date);
  });

  it('rejeita título curto e data inválida', () => {
    expect(
      eventoSchema.safeParse({
        titulo: 'Oi',
        dataHora: '2026-09-06T10:30',
        local: 'Parque',
        descricao: 'Encontro presencial do grupo.',
      }).success,
    ).toBe(false);
    expect(
      eventoSchema.safeParse({
        titulo: 'Encontro',
        dataHora: 'amanha',
        local: 'Parque',
        descricao: 'Encontro presencial do grupo.',
      }).success,
    ).toBe(false);
  });
});
