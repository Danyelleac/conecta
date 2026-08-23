# Roteiro de vídeo — Conecta (AC2)

1. Subir Postgres (`docker compose up -d`), migrar, seed e iniciar backend (`3001`) e frontend (`5173`).
2. Abrir a home e mostrar os grupos seed (Clube do Livro, Trilha & Natureza, Corrida no Ibirapuera).
3. Filtrar cidade com trecho `paulo` e uma categoria (ex.: Livros). Mostrar a lista reduzida.
4. Combinar um filtro que não retorna nada e mostrar: “Nenhum grupo encontrado para esses filtros...”
5. Limpar filtros (`Todas` + cidade vazia).
6. Entrar como **Danyelle Amarante** (`danyelle@conecta.dev` / `123456`).
7. Mostrar que **Excluir** aparece só nos grupos dela (não no de Lucas).
8. Clicar em Excluir, confirmar no modal e ver o card sumir **sem F5**.
9. (Opcional) Conferir no banco: `SELECT id, nome FROM "Grupo";`
10. Mostrar Swagger em `http://localhost:3001/docs` (query params e DELETE).
