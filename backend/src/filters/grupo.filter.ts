import type { Prisma } from '@prisma/client';

export function grupoWhere(query: { cidade?: unknown; categoria?: unknown }): Prisma.GrupoWhereInput {
  const where: Prisma.GrupoWhereInput = {};

  const cidade = typeof query.cidade === 'string' ? query.cidade.trim() : '';
  if (cidade) {
    where.cidade = { contains: cidade, mode: 'insensitive' };
  }

  const categoria = typeof query.categoria === 'string' ? query.categoria.trim() : '';
  if (categoria) {
    where.categoria = { equals: categoria, mode: 'insensitive' };
  }

  return where;
}
