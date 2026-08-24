import { z } from 'zod';

export function isWhatsappLink(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    return host === 'wa.me' || host === 'chat.whatsapp.com' || host.endsWith('whatsapp.com');
  } catch {
    return false;
  }
}

const whatsappField = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || isWhatsappLink(value), {
    message: 'Informe um link válido do grupo do WhatsApp (chat.whatsapp.com ou wa.me).',
  });

export const grupoSchema = z.object({
  nome: z.string().trim().min(3, 'O nome deve ter pelo menos 3 caracteres.'),
  categoria: z.string().trim().min(2, 'Informe a categoria.'),
  cidade: z.string().trim().min(2, 'Informe a cidade.'),
  frequencia: z.string().trim().min(2, 'Informe a frequência.'),
  descricao: z.string().trim().min(10, 'A descrição deve ter pelo menos 10 caracteres.'),
  whatsapp: whatsappField,
});
