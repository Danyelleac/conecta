import { compare, hash } from 'bcryptjs';
import { cadastrarUsuario, findUserByEmail } from './grupo.service';
import { publicUser } from '../schemas/auth';

export async function cadastrar(nome: string, email: string, senha: string) {
  const exists = await findUserByEmail(email);
  if (exists) {
    return { status: 409 as const, body: { error: 'Este e-mail já está cadastrado.' } };
  }

  const user = await cadastrarUsuario({
    nome,
    email,
    senhaHash: await hash(senha, 12),
  });

  return { status: 201 as const, body: publicUser(user) };
}

export async function login(email: string, senha: string) {
  const user = await findUserByEmail(email);
  if (!user || !(await compare(senha, user.senhaHash))) {
    return { status: 401 as const, body: { error: 'E-mail ou senha incorretos.' } };
  }
  return { status: 200 as const, body: publicUser(user) };
}
