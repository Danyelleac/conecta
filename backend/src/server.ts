import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { authRouter } from './routes/auth.routes';
import { grupoRouter } from './routes/grupo.routes';
import { openApiSpec } from './docs/openapi';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/docs.json', (_req, res) => res.json(openApiSpec));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, { customSiteTitle: 'Conecta API' }));

app.use('/auth', authRouter);
app.use('/grupos', grupoRouter);

if (!process.env.VITEST) {
  app.listen(3001, () => {
    console.log('Conecta API em http://localhost:3001');
  });
}
