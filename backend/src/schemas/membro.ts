import { z } from 'zod';

export const membroSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome.'),
  email: z.string().trim().email('Informe um e-mail válido.').transform((value) => value.toLowerCase()),
});
