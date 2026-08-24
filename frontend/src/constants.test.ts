import { describe, expect, it } from 'vitest';
import { CATEGORIAS, FREQUENCIAS } from './constants';

describe('constants', () => {
  it('expõe categorias e frequências do formulário', () => {
    expect(CATEGORIAS).toEqual(['Livros', 'Trilha', 'Corrida', 'Teatro', 'Gastronomia', 'Jogos', 'Outros']);
    expect(FREQUENCIAS).toEqual(['Semanal', 'Quinzenal', 'Mensal']);
  });
});
