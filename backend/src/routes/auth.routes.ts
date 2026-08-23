import { Router } from 'express';
import { autenticar, cadastro } from '../controllers/auth.controller';

export const authRouter = Router();

authRouter.post('/cadastro', cadastro);
authRouter.post('/login', autenticar);
