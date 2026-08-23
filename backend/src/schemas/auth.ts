import { z } from 'zod';

export const cadastroSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome.'),
  email: z.string().trim().email('Informe um e-mail válido.'),
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  senha: z.string().min(1, 'Informe sua senha.'),
});

export function publicUser(user: { id: number; nome: string; email: string }) {
  return { id: user.id, nome: user.nome, email: user.email };
}

export function zodError(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Dados inválidos.';
}
