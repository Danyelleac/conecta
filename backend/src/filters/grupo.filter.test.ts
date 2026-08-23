import { describe, expect, it } from 'vitest';
import { grupoWhere } from './grupo.filter';

describe('grupoWhere', () => {
  it('ignora cidade e categoria vazias', () => {
    expect(grupoWhere({ cidade: '  ', categoria: '' })).toEqual({});
  });

  it('filtra cidade com contains insensitive', () => {
    expect(grupoWhere({ cidade: '  paulo  ' })).toEqual({
      cidade: { contains: 'paulo', mode: 'insensitive' },
    });
  });

  it('filtra categoria com equals insensitive', () => {
    expect(grupoWhere({ categoria: ' Livros ' })).toEqual({
      categoria: { equals: 'Livros', mode: 'insensitive' },
    });
  });

  it('combina cidade e categoria', () => {
    expect(grupoWhere({ cidade: 'paulo', categoria: 'Corrida' })).toEqual({
      cidade: { contains: 'paulo', mode: 'insensitive' },
      categoria: { equals: 'Corrida', mode: 'insensitive' },
    });
  });
});
