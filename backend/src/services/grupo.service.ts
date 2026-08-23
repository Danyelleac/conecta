import { PrismaClient, type Prisma } from '@prisma/client';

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

export async function listGrupos(where: Prisma.GrupoWhereInput = {}) {
  return prisma.grupo.findMany({
    where,
    include: criadorSelect,
    orderBy: { createdAt: 'desc' },
  });
}

export async function findGrupoById(id: number) {
  return prisma.grupo.findUnique({
    where: { id },
    include: criadorSelect,
  });
}

export async function deleteGrupo(id: number) {
  return prisma.grupo.delete({ where: { id } });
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
