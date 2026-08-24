import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.evento.deleteMany();
  await prisma.membro.deleteMany();
  await prisma.grupo.deleteMany();
  await prisma.user.deleteMany();

  const senhaHash = await hash('123456', 12);

  const danyelle = await prisma.user.create({
    data: {
      nome: 'Danyelle Amarante',
      email: 'danyelle@conecta.dev',
      senhaHash,
    },
  });

  const lucas = await prisma.user.create({
    data: {
      nome: 'Lucas Lima',
      email: 'lucas@conecta.dev',
      senhaHash,
    },
  });

  const livro = await prisma.grupo.create({
    data: {
      nome: 'Clube do Livro',
      categoria: 'Livros',
      cidade: 'São Paulo, SP',
      frequencia: 'Mensal',
      descricao:
        'Encontros para conversar sobre ficção, café e boas histórias. Aos sabados às 10h30min no café da esquina rua das flores, 123 - Centro - São Paulo, SP.',
      criadorId: danyelle.id,
      whatsapp: 'https://chat.whatsapp.com/clube-do-livro',
    },
  });

  const trilha = await prisma.grupo.create({
    data: {
      nome: 'Trilha & Natureza',
      categoria: 'Trilha',
      cidade: 'Santo André, SP',
      frequencia: 'Quinzenal',
      descricao:
        'Caminhadas leves na Serra do Mar e em Paranapiacaba. Aos domingos às 8h30min na entrada do parque da cidade de Santo André, SP.',
      criadorId: lucas.id,
    },
  });

  const corrida = await prisma.grupo.create({
    data: {
      nome: 'Corrida no Ibirapuera',
      categoria: 'Corrida',
      cidade: 'São Paulo, SP',
      frequencia: 'Semanal',
      descricao:
        'Treinos de 5 km. Todos os ritmos são bem-vindos. Aos segundas às 18h30min na entrada do parque do Ibirapuera, São Paulo, SP.',
      criadorId: lucas.id,
    },
  });

  await prisma.membro.createMany({
    data: [
      { nome: danyelle.nome, email: danyelle.email, grupoId: livro.id },
      { nome: 'Ana Souza', email: 'ana@conecta.dev', grupoId: livro.id },
      { nome: 'Pedro Alves', email: 'pedro@conecta.dev', grupoId: livro.id },
      { nome: lucas.nome, email: lucas.email, grupoId: trilha.id },
      { nome: 'Marina Costa', email: 'marina@conecta.dev', grupoId: trilha.id },
      { nome: lucas.nome, email: lucas.email, grupoId: corrida.id },
      { nome: 'João Ribeiro', email: 'joao@conecta.dev', grupoId: corrida.id },
    ],
  });

  await prisma.evento.create({
    data: {
      titulo: 'Café literário de setembro',
      dataHora: new Date('2026-09-06T13:30:00.000Z'),
      local: 'Café das Flores, Rua das Flores 123 — Centro, São Paulo',
      descricao: 'Conversa sobre o livro do mês, café e indicações de leitura.',
      grupoId: livro.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
