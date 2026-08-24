# Diagramas UML — Conecta

Exportados em SVG.

- [Diagrama de casos de uso](./casos-de-uso.svg)
- [Diagrama de classes](./classes.svg)

## Casos de uso

| Ator | Casos |
| --- | --- |
| Visitante | Cadastrar/entrar, listar e filtrar grupos, ver detalhes, ver membros, ver próximo encontro |
| Usuária autenticada | Criar grupo, inscrever-se no grupo |
| Organizadora (criadora) | Excluir grupo, agendar encontro |

## Classes

`User` 1 — cria — \* `Grupo` · `Grupo` 1 — tem — \* `Membro` · `Grupo` 1 — agenda — \* `Evento`.
