import { Router } from 'express';
import { create, inscrever, list, membros, remove } from '../controllers/grupo.controller';

export const grupoRouter = Router();

grupoRouter.get('/', list);
grupoRouter.post('/', create);
grupoRouter.get('/:id/membros', membros);
grupoRouter.post('/:id/membros', inscrever);
grupoRouter.delete('/:id', remove);
