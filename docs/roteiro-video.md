# Roteiro de vídeo — Conecta

1. Subir Postgres (`docker compose up -d`), migrar, seed e iniciar backend (`3001`) e frontend (`5173`).
2. Abrir a home e mostrar os grupos seed com a **contagem de participantes** no card.
3. Clicar em **Ver grupo** no Clube do Livro e mostrar a lista de membros (seed: Ana Souza, Pedro Alves).
4. Preencher o formulário de inscrição (nome + e-mail válido) e clicar em **Confirmar inscrição**.
5. Mostrar o toast de sucesso, o novo nome na lista e a contagem do card subindo **sem F5**.
6. Tentar o mesmo e-mail de novo e mostrar o erro de duplicidade.
7. (Opcional) Abrir um grupo inexistente via API e mostrar 404: `GET http://localhost:3001/grupos/999/membros`.
8. Conferir no banco: `SELECT id, nome, email, "grupoId" FROM "Membro";`
9. Mostrar Swagger em `http://localhost:3001/docs` (`GET` e `POST /grupos/{id}/membros` e `/grupos/{id}/eventos`).
10. Com a criadora logada, abrir o Clube do Livro e mostrar a seção **Próximo Encontro** (seed: Café literário de setembro).
11. Agendar um novo encontro (título, data/hora, local, descrição) e conferir o card atualizado sem F5.
12. (Opcional) Como Lucas, tentar `POST /grupos/{id}/eventos` no grupo da Danyelle e mostrar **403**.
