import { Router } from 'express';
import { create, list } from '../controllers/grupo.controller';

export const grupoRouter = Router();

grupoRouter.get('/', list);
grupoRouter.post('/', create);
