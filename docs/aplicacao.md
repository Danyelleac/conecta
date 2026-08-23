# Aplicação Conecta (AC1 + AC2)

O Conecta é uma plataforma para cadastrar e descobrir grupos locais por interesse. O escopo desta entrega é:

- cadastro e login de usuária
- criação de grupo
- listagem de grupos
- filtro por cidade (parcial) e categoria (exata)
- exclusão do grupo pela criadora

Não há inscrição em grupo, lista de membros nem eventos.

## Arquitetura

Três camadas no backend:

1. **schemas** — validação Zod
2. **filters** — montagem do `where` Prisma a partir da query HTTP
3. **services** — acesso ao Prisma
4. **controllers / routes** — HTTP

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
| GET | `/grupos?cidade=&categoria=` | não | lista com criador, `orderBy createdAt desc`; cidade `contains` insensitive; categoria `equals` insensitive |
| POST | `/grupos` | sim | 401 sem user; 400 Zod; 201 grupo |
| DELETE | `/grupos/:id` | sim | 401; 400 id inválido; 404; 403 se não é criadora; **204** |

Identidade = header `x-user-id` (não é JWT).

## Frontend

- Filtros reativos: input de cidade + chips de categoria (`Todas` limpa a categoria).
- Empty: “Nenhum grupo cadastrado ainda.” (sem filtro) vs “Nenhum grupo encontrado para esses filtros...” (com filtro).
- Botão **Excluir** só aparece se a usuária logada for a criadora.
- Confirmação em modal; após sucesso o card some sem recarregar a página.

## Qualidade

`npm run test`, `npm run tsc` e `npm run eslint` passam em `backend/` e `frontend/`.
