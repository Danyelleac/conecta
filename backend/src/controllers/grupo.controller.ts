import type { Request, Response } from 'express';
import { grupoSchema } from '../schemas/grupo';
import { membroSchema } from '../schemas/membro';
import { eventoSchema } from '../schemas/evento';
import { zodError } from '../schemas/auth';
import { grupoWhere } from '../filters/grupo.filter';
import {
  createEvento,
  createGrupo,
  createMembro,
  deleteGrupo,
  deleteMembro,
  findGrupoById,
  findMembroByEmail,
  findUserById,
  listEventos,
  listGrupos,
  listMembros,
  proximoEvento,
  updateGrupo,
} from '../services/grupo.service';

export function getUserId(req: Request) {
  const raw = req.header('x-user-id');
  if (!raw) return null;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export function parseGrupoId(req: Request) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

export async function list(req: Request, res: Response) {
  const grupos = await listGrupos(grupoWhere(req.query));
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

  const criador = await findUserById(userId);
  if (!criador) {
    return res.status(401).json({ error: 'Faça login para criar um grupo.' });
  }

  const grupo = await createGrupo(parsed.data, criador);
  return res.status(201).json(grupo);
}

export async function update(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Faça login para editar um grupo.' });
  }

  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  if (grupo.criadorId !== userId) {
    return res.status(403).json({ error: 'Só a criadora pode editar o grupo.' });
  }

  const parsed = grupoSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  const atualizado = await updateGrupo(id, parsed.data);
  return res.json(atualizado);
}

export async function remove(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Faça login para excluir um grupo.' });
  }

  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  if (grupo.criadorId !== userId) {
    return res.status(403).json({ error: 'Só a criadora pode excluir o grupo.' });
  }

  await deleteGrupo(id);
  return res.sendStatus(204);
}

export async function membros(req: Request, res: Response) {
  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  const lista = await listMembros(id);
  return res.json({ total: lista.length, membros: lista });
}

export async function inscrever(req: Request, res: Response) {
  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  const parsed = membroSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  if (parsed.data.email === grupo.criador.email.toLowerCase()) {
    return res.status(409).json({ error: 'A criadora já faz parte do grupo.' });
  }

  const existente = await findMembroByEmail(id, parsed.data.email);
  if (existente) {
    return res.status(409).json({ error: 'Este e-mail já está inscrito neste grupo.' });
  }

  const membro = await createMembro(id, parsed.data);
  return res.status(201).json(membro);
}

export async function descadastrar(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Faça login para sair do grupo.' });
  }

  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  if (grupo.criadorId === userId) {
    return res.status(403).json({ error: 'A organizadora não pode sair do próprio grupo.' });
  }

  const user = await findUserById(userId);
  if (!user) {
    return res.status(401).json({ error: 'Faça login para sair do grupo.' });
  }

  const existente = await findMembroByEmail(id, user.email.toLowerCase());
  if (!existente) {
    return res.status(404).json({ error: 'Você não está inscrita neste grupo.' });
  }

  await deleteMembro(id, user.email.toLowerCase());
  return res.sendStatus(204);
}

export async function eventos(req: Request, res: Response) {
  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  const lista = await listEventos(id);
  return res.json({ eventos: lista, proximo: proximoEvento(lista) });
}

export async function criarEvento(req: Request, res: Response) {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Faça login para agendar um encontro.' });
  }

  const id = parseGrupoId(req);
  if (!id) {
    return res.status(400).json({ error: 'Id inválido.' });
  }

  const grupo = await findGrupoById(id);
  if (!grupo) {
    return res.status(404).json({ error: 'Grupo não encontrado.' });
  }

  if (grupo.criadorId !== userId) {
    return res.status(403).json({ error: 'Só a organizadora pode agendar encontros.' });
  }

  const parsed = eventoSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  const evento = await createEvento(id, parsed.data);
  return res.status(201).json(evento);
}
