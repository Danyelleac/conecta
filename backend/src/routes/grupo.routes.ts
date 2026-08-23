import { Router } from 'express';
import { create, list, remove } from '../controllers/grupo.controller';

export const grupoRouter = Router();

grupoRouter.get('/', list);
grupoRouter.post('/', create);
grupoRouter.delete('/:id', remove);
