import { PrismaClient, type Prisma } from '@prisma/client';

export const prisma = new PrismaClient();

export const grupoInclude = {
  criador: { select: { id: true, nome: true, email: true } },
  _count: { select: { membros: true } },
} as const;

export const criadorSelect = grupoInclude;

export async function cadastrarUsuario(data: { nome: string; email: string; senhaHash: string }) {
  return prisma.user.create({ data });
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function listGrupos(where: Prisma.GrupoWhereInput = {}) {
  return prisma.grupo.findMany({
    where,
    include: grupoInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function findGrupoById(id: number) {
  return prisma.grupo.findUnique({
    where: { id },
    include: grupoInclude,
  });
}

export async function deleteGrupo(id: number) {
  return prisma.grupo.delete({ where: { id } });
}

export async function updateGrupo(
  id: number,
  data: {
    nome: string;
    categoria: string;
    cidade: string;
    frequencia: string;
    descricao: string;
    whatsapp?: string | null;
  },
) {
  return prisma.grupo.update({
    where: { id },
    data,
    include: grupoInclude,
  });
}

export async function findUserById(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, nome: true, email: true },
  });
}

export async function createGrupo(
  data: {
    nome: string;
    categoria: string;
    cidade: string;
    frequencia: string;
    descricao: string;
    whatsapp?: string | null;
  },
  criador: { id: number; nome: string; email: string },
) {
  return prisma.$transaction(async (tx) => {
    const grupo = await tx.grupo.create({
      data: { ...data, criadorId: criador.id },
    });
    await tx.membro.create({
      data: {
        nome: criador.nome,
        email: criador.email.toLowerCase(),
        grupoId: grupo.id,
      },
    });
    return tx.grupo.findUniqueOrThrow({
      where: { id: grupo.id },
      include: grupoInclude,
    });
  });
}

export const membroSelect = { id: true, nome: true, email: true, createdAt: true } as const;

export async function listMembros(grupoId: number) {
  return prisma.membro.findMany({
    where: { grupoId },
    select: membroSelect,
    orderBy: { createdAt: 'asc' },
  });
}

export async function findMembroByEmail(grupoId: number, email: string) {
  return prisma.membro.findUnique({
    where: { grupoId_email: { grupoId, email } },
    select: membroSelect,
  });
}

export async function createMembro(grupoId: number, data: { nome: string; email: string }) {
  return prisma.membro.create({
    data: { ...data, grupoId },
    select: membroSelect,
  });
}

export async function deleteMembro(grupoId: number, email: string) {
  return prisma.membro.delete({
    where: { grupoId_email: { grupoId, email } },
  });
}

export const eventoSelect = {
  id: true,
  titulo: true,
  dataHora: true,
  local: true,
  descricao: true,
  createdAt: true,
} as const;

export async function listEventos(grupoId: number) {
  return prisma.evento.findMany({
    where: { grupoId },
    select: eventoSelect,
    orderBy: { dataHora: 'asc' },
  });
}

export function proximoEvento<T extends { dataHora: Date }>(eventos: T[], agora = new Date()) {
  return eventos.find((evento) => evento.dataHora.getTime() >= agora.getTime()) ?? null;
}

export async function createEvento(
  grupoId: number,
  data: { titulo: string; dataHora: Date; local: string; descricao: string },
) {
  return prisma.$transaction(async (tx) => {
    await tx.evento.deleteMany({ where: { grupoId } });
    return tx.evento.create({
      data: { ...data, grupoId },
      select: eventoSelect,
    });
  });
}
