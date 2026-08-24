import { Router } from 'express';
import { create, criarEvento, descadastrar, eventos, inscrever, list, membros, remove, update } from '../controllers/grupo.controller';

export const grupoRouter = Router();

grupoRouter.get('/', list);
grupoRouter.post('/', create);
grupoRouter.get('/:id/membros', membros);
grupoRouter.post('/:id/membros', inscrever);
grupoRouter.delete('/:id/membros', descadastrar);
grupoRouter.get('/:id/eventos', eventos);
grupoRouter.post('/:id/eventos', criarEvento);
grupoRouter.put('/:id', update);
grupoRouter.delete('/:id', remove);
