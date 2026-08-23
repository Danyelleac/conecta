import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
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

  await prisma.grupo.createMany({
    data: [
      {
        nome: 'Clube do Livro',
        categoria: 'Livros',
        cidade: 'São Paulo',
        frequencia: 'Mensal',
        descricao:
          'Encontros mensais para conversar sobre literatura contemporânea e clássicos brasileiros.',
        criadorId: danyelle.id,
      },
      {
        nome: 'Trilha & Natureza',
        categoria: 'Trilha',
        cidade: 'Santo André',
        frequencia: 'Quinzenal',
        descricao: 'Caminhadas leves na Serra do Mar, com foco em iniciantes e ritmo colaborativo.',
        criadorId: lucas.id,
      },
      {
        nome: 'Corrida no Ibirapuera',
        categoria: 'Corrida',
        cidade: 'São Paulo',
        frequencia: 'Semanal',
        descricao: 'Treinos semanais de corrida no Parque Ibirapuera, do trote ao ritmo intermediário.',
        criadorId: lucas.id,
      },
    ],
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
