export type User = {
  id: number;
  nome: string;
  email: string;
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
};

export type GrupoInput = {
  nome: string;
  categoria: string;
  cidade: string;
  frequencia: string;
  descricao: string;
};
