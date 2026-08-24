# Conecta

Plataforma social para criar e descobrir comunidades locais por interesses (livros, corrida, trilha e teatro).

- Backend (Express + Prisma + PostgreSQL): porta **3001**
- Frontend (React + Vite + Tailwind): porta **5173**
- Banco local (Docker): `localhost:5433`, database `conectadb`

Usuária de demonstração: **Danyelle Amarante** (`danyelle@conecta.dev` / `123456`). Também há **Lucas Lima** (`lucas@conecta.dev` / `123456`) — só a criadora exclui o próprio grupo.

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## 1. Banco local

Na raiz do repositório:

```bash
docker compose up -d
cp backend/.env.example backend/.env
```

`DATABASE_URL` esperado:

```text
postgresql://postgres:postgres@localhost:5433/conectadb?schema=public
```

## 2. Backend

```bash
cd backend
npm install
npx prisma generate
npm run db:migrate
npm run seed
npm run dev
```

- Health: `GET http://localhost:3001/health`
- Swagger: `http://localhost:3001/docs`
- Spec: `GET http://localhost:3001/docs.json`
- Autenticação: header `x-user-id` com o id numérico da usuária

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. A API padrão é `http://localhost:3001`. Para apontar para outro host:

```bash
VITE_API_URL=http://localhost:3001 npm run dev
```

## Scripts de qualidade

Cada pasta (`backend` e `frontend`) tem:

| Script | O que faz |
| --- | --- |
| `npm run test` | Testes unitários com Vitest |
| `npm run tsc` | Checagem de tipos |
| `npm run eslint` | Lint |
| `npm run lint:fix` | Corrige automaticamente o que o ESLint souber ajustar |
| `npm run build` | Compila o projeto |

## Encerrar o banco

```bash
docker compose down
```

Para apagar também os dados persistidos:

```bash
docker compose down -v
```

## Diagramas UML (avaliação final)

Documentação arquitetural em [docs/uml/](docs/uml/):

- [Diagrama de casos de uso](docs/uml/casos-de-uso.svg)
- [Diagrama de classes](docs/uml/classes.svg)

Mais detalhes em [docs/aplicacao.md](docs/aplicacao.md) e [docs/README.md](docs/README.md).
