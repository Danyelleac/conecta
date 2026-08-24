import { z } from 'zod';

export const eventoSchema = z.object({
  titulo: z.string().trim().min(3, 'O título deve ter pelo menos 3 caracteres.'),
  dataHora: z
    .string()
    .trim()
    .min(1, 'Informe a data e a hora.')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Informe uma data e hora válidas.')
    .transform((value) => new Date(value)),
  local: z.string().trim().min(2, 'Informe o local.'),
  descricao: z.string().trim().min(10, 'A descrição deve ter pelo menos 10 caracteres.'),
});
