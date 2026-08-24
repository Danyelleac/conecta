# Aplicação Conecta

O Conecta é uma plataforma para cadastrar e descobrir grupos locais por interesse. O escopo desta entrega é:

- cadastro e login de usuária
- criação de grupo
- listagem de grupos
- filtro por cidade (parcial) e categoria (exata)
- exclusão do grupo pela criadora
- inscrição de participantes e lista de membros
- edição do grupo pela criadora, com link opcional do grupo no WhatsApp
- agendamento de encontros presenciais (um próximo encontro por grupo; o novo substitui o anterior)

Diagramas UML: [casos de uso](./uml/casos-de-uso.svg) e [classes](./uml/classes.svg).

## Arquitetura

Camadas no backend:

1. **schemas** — validação Zod
2. **filters** — montagem do `where` Prisma a partir da query HTTP
3. **services** — acesso ao Prisma
4. **controllers / routes** — HTTP

O frontend é uma SPA única (`App.tsx`) que consome a API via `x-user-id`.

## Modelo

- `User`: `id`, `nome`, `email` único, `senhaHash`, relação `grupos`
- `Grupo`: `nome`, `categoria`, `cidade`, `frequencia`, `descricao`, `whatsapp` (opcional), `criadorId`, `createdAt`, relações `membros` e `eventos`
- `Membro`: `nome`, `email`, `grupoId` (FK com `ON DELETE CASCADE`), `createdAt`, único por (`grupoId`, `email`)
- `Evento`: `titulo`, `dataHora`, `local`, `descricao`, `grupoId` (FK com `ON DELETE CASCADE`), `createdAt`

A relação Membro → Grupo é **N:1**. Evento → Grupo também é **N:1**. Apagar o grupo remove membros e encontros.

## API

| Método | Caminho | Auth | Comportamento |
| --- | --- | --- | --- |
| GET | `/health` | não | `{ ok: true }` |
| GET | `/docs` | não | Swagger UI (`Conecta API`) |
| GET | `/docs.json` | não | spec OpenAPI |
| POST | `/auth/cadastro` | não | 409 se e-mail existe; 201 `{ id, nome, email }` |
| POST | `/auth/login` | não | 401 e-mail/senha inválidos |
| GET | `/grupos?cidade=&categoria=` | não | lista com criador e `_count.membros`; cidade `contains` insensitive; categoria `equals` insensitive |
| POST | `/grupos` | sim | 401 sem user; 400 Zod; 201 grupo |
| PUT | `/grupos/:id` | sim | 401; 400; 404; **403** se não é criadora; **200** grupo |
| DELETE | `/grupos/:id` | sim | 401; 400 id inválido; 404; 403 se não é criadora; **204** |
| GET | `/grupos/:id/membros` | não | 400 id inválido; 404 grupo inexistente; 200 `{ total, membros }` |
| POST | `/grupos/:id/membros` | não | 400 validação; 404; 409 e-mail já inscrito; **201** membro |
| DELETE | `/grupos/:id/membros` | sim | 401; 400; 404; **403** se for a organizadora; **204** sai do grupo |
| GET | `/grupos/:id/eventos` | não | 400 id inválido; 404; 200 `{ eventos, proximo }` (`proximo` = primeiro com `dataHora` ≥ agora, ou `null`) |
| POST | `/grupos/:id/eventos` | sim | 401; 400; 404; **403** se não é a organizadora; **201** evento (substitui o encontro anterior) |

Identidade = header `x-user-id` (não é JWT). Inscrição de membro não exige login: valida nome e e-mail do participante. Só a criadora do grupo agenda encontros.

## Frontend

- Filtros reativos: input de cidade + chips de categoria (`Todas` limpa a categoria).
- Empty: “Nenhum grupo cadastrado ainda.” (sem filtro) vs “Nenhum grupo encontrado para esses filtros...” (com filtro).
- Botão **Excluir** só aparece se a usuária logada for a criadora.
- Confirmação em modal; após sucesso o card some sem recarregar a página.
- Card mostra a **contagem de participantes**.
- Modal do grupo tem seção **Próximo Encontro**, lista de membros e formulário de inscrição só se a usuária logada ainda não for participante. Quem já está no grupo vê **Descadastrar-se**. A organizadora vê **Editar grupo** (incluindo o link do WhatsApp) e o formulário **Agendar/Atualizar encontro**. Um novo encontro substitui o anterior. Após POST/PUT/DELETE a tela atualiza sem recarregar a página.

## Qualidade

`npm run test`, `npm run tsc` e `npm run eslint` passam em `backend/` e `frontend/`.
