import { z } from 'zod';

export const grupoSchema = z.object({
  nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
  categoria: z.string().trim().min(2, 'Informe a categoria.'),
  cidade: z.string().trim().min(2, 'Informe a cidade.'),
  frequencia: z.string().trim().min(2, 'Informe a frequência.'),
  descricao: z.string().trim().min(10, 'A descrição deve ter pelo menos 10 caracteres.'),
});
