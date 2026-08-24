import type { Grupo, User } from '../types';

export const userDanyelle: User = {
  id: 1,
  nome: 'Danyelle Amarante',
  email: 'danyelle@conecta.dev',
};

export const userLucas: User = {
  id: 2,
  nome: 'Lucas Lima',
  email: 'lucas@conecta.dev',
};

export const grupoLivros: Grupo = {
  id: 1,
  nome: 'Clube do Livro',
  categoria: 'Livros',
  cidade: 'São Paulo',
  frequencia: 'Mensal',
  descricao: 'Encontros mensais para conversar sobre literatura contemporânea.',
  criadorId: 1,
  criador: userDanyelle,
  createdAt: '2026-08-01T12:00:00.000Z',
  _count: { membros: 2 },
  whatsapp: 'https://chat.whatsapp.com/clube-do-livro',
};

export const grupoTrilha: Grupo = {
  ...grupoLivros,
  id: 2,
  nome: 'Trilha & Natureza',
  categoria: 'Trilha',
  cidade: 'Santo André',
  frequencia: 'Quinzenal',
  descricao: 'Caminhadas leves na Serra do Mar.',
  criadorId: 2,
  criador: userLucas,
  _count: { membros: 1 },
  whatsapp: null,
};
