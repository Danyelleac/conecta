import type { Request, Response } from 'express';
import { cadastroSchema, loginSchema, zodError } from '../schemas/auth';
import { cadastrar, login } from '../services/auth.service';

export async function cadastro(req: Request, res: Response) {
  const parsed = cadastroSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  const result = await cadastrar(parsed.data.nome, parsed.data.email, parsed.data.senha);
  return res.status(result.status).json(result.body);
}

export async function autenticar(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: zodError(parsed.error) });
  }

  const result = await login(parsed.data.email, parsed.data.senha);
  return res.status(result.status).json(result.body);
}
