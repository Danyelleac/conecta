import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export const criadorSelect = {
  criador: { select: { id: true, nome: true, email: true } },
} as const;

export async function cadastrarUsuario(data: { nome: string; email: string; senhaHash: string }) {
  return prisma.user.create({ data });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function listGrupos() {
  return prisma.grupo.findMany({
    include: criadorSelect,
    orderBy: { createdAt: 'desc' },
  });
}

export async function createGrupo(
  data: {
    nome: string;
    categoria: string;
    cidade: string;
    frequencia: string;
    descricao: string;
  },
  criadorId: number,
) {
  return prisma.grupo.create({
    data: { ...data, criadorId },
    include: criadorSelect,
  });
}
