import type { Evento, EventoInput, Grupo, GrupoInput, Membro, MembroInput, User } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

function userIdHeader(): Record<string, string> {
  const stored = localStorage.getItem('conecta-user');
  if (!stored) return {};
  try {
    const user = JSON.parse(stored) as User;
    return { 'x-user-id': String(user.id) };
  } catch {
    return {};
  }
}

function extractError(data: unknown) {
  if (!data || typeof data !== 'object') return 'Não foi possível concluir a ação.';
  const error = (data as { error?: unknown }).error;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const fieldErrors = (error as { fieldErrors?: Record<string, string[]> }).fieldErrors;
    if (fieldErrors) {
      const first = Object.values(fieldErrors).flat()[0];
      if (first) return first;
    }
    const formErrors = (error as { formErrors?: string[] }).formErrors;
    if (formErrors?.[0]) return formErrors[0];
  }
  return 'Não foi possível concluir a ação.';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...userIdHeader(),
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(extractError(data));
  }
  return data as T;
}

export const api = {
  list: (filters?: { cidade?: string; categoria?: string }) => {
    const params = new URLSearchParams();
    if (filters?.cidade?.trim()) params.set('cidade', filters.cidade.trim());
    if (filters?.categoria?.trim()) params.set('categoria', filters.categoria.trim());
    const qs = params.toString();
    return request<Grupo[]>(`/grupos${qs ? `?${qs}` : ''}`);
  },
  create: (body: GrupoInput) =>
    request<Grupo>('/grupos', { method: 'POST', body: JSON.stringify(body) }),
  remove: (id: number) => request<void>(`/grupos/${id}`, { method: 'DELETE' }),
  listMembros: (grupoId: number) => request<{ total: number; membros: Membro[] }>(`/grupos/${grupoId}/membros`),
  inscrever: (grupoId: number, body: MembroInput) =>
    request<Membro>(`/grupos/${grupoId}/membros`, { method: 'POST', body: JSON.stringify(body) }),
  descadastrar: (grupoId: number) => request<void>(`/grupos/${grupoId}/membros`, { method: 'DELETE' }),
  listEventos: (grupoId: number) =>
    request<{ eventos: Evento[]; proximo: Evento | null }>(`/grupos/${grupoId}/eventos`),
  criarEvento: (grupoId: number, body: EventoInput) =>
    request<Evento>(`/grupos/${grupoId}/eventos`, { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: GrupoInput) =>
    request<Grupo>(`/grupos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  login: (body: { email: string; senha: string }) =>
    request<User>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: { nome: string; email: string; senha: string }) =>
    request<User>('/auth/cadastro', { method: 'POST', body: JSON.stringify(body) }),
};
