import type { Request, Response } from 'express';
import { grupoSchema } from '../schemas/grupo';
import { zodError } from '../schemas/auth';
import { createGrupo, listGrupos } from '../services/grupo.service';

export function getUserId(req: Request) {
  const raw = req.header('x-user-id');
  if (!raw) return null;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export async function list(_req: Request, res: Response) {
  const grupos = await listGrupos();
  return res.json(grupos);
}

export async function create(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Faça login para criar um grupo.' });
  }

  const parsed = grupoSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  const grupo = await createGrupo(parsed.data, userId);
  return res.status(201).json(grupo);
}
