export type User = {
  id: number;
  nome: string;
  email: string;
};

export type Membro = {
  id: number;
  nome: string;
  email: string;
  createdAt: string;
};

export type Grupo = {
  id: number;
  nome: string;
  categoria: string;
  cidade: string;
  frequencia: string;
  descricao: string;
  criadorId: number;
  criador: User;
  createdAt: string;
  _count: { membros: number };
};

export type GrupoInput = {
  nome: string;
  categoria: string;
  cidade: string;
  frequencia: string;
  descricao: string;
};

export type MembroInput = {
  nome: string;
  email: string;
};
