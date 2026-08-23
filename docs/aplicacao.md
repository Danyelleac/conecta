# Aplicação Conecta (AC1)

O Conecta é uma plataforma para cadastrar e descobrir grupos locais por interesse. Nesta entrega (AC1) o escopo é:

- cadastro e login de usuária
- criação de grupo
- listagem de grupos

Não há inscrição em grupo, lista de membros nem eventos.

## Arquitetura

Três camadas no backend:

1. **schemas** — validação Zod
2. **services** — acesso ao Prisma
3. **controllers / routes** — HTTP

O frontend é uma SPA única (`App.tsx`) que consome a API via `x-user-id`.

## Modelo

- `User`: `id`, `nome`, `email` único, `senhaHash`, relação `grupos`
- `Grupo`: `nome`, `categoria`, `cidade`, `frequencia`, `descricao`, `criadorId`, `createdAt`

## API

| Método | Caminho | Auth | Comportamento |
| --- | --- | --- | --- |
| GET | `/health` | não | `{ ok: true }` |
| GET | `/docs` | não | Swagger UI (`Conecta API`) |
| GET | `/docs.json` | não | spec OpenAPI |
| POST | `/auth/cadastro` | não | 409 se e-mail existe; 201 `{ id, nome, email }` |
| POST | `/auth/login` | não | 401 e-mail/senha inválidos |
| GET | `/grupos` | não | lista com criador, `orderBy createdAt desc` |
| POST | `/grupos` | sim | 401 sem user; 400 Zod; 201 grupo |

Identidade = header `x-user-id` (não é JWT).

## Qualidade

`npm run test`, `npm run tsc` e `npm run eslint` passam em `backend/` e `frontend/`.
