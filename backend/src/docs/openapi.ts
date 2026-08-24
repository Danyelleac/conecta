export const openApiSpec = {

  openapi: '3.0.3',
  info: {
    title: 'Conecta API',
    version: '1.0.0',
    description: 'API da plataforma Conecta para cadastro, login e grupos locais.',
  },
  servers: [{ url: 'http://localhost:3001' }],
  components: {
    securitySchemes: {
      UserId: {
        type: 'apiKey',
        in: 'header',
        name: 'x-user-id',
        description: 'ID numérico da usuária autenticada (não é JWT).',
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: {
          200: {
            description: 'API no ar',
            content: { 'application/json': { schema: { example: { ok: true } } } },
          },
        },
      },
    },
    '/auth/cadastro': {
      post: {
        summary: 'Cadastrar usuária',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome', 'email', 'senha'],
                properties: {
                  nome: { type: 'string' },
                  email: { type: 'string' },
                  senha: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Usuária criada' },
          400: { description: 'Validação' },
          409: { description: 'E-mail já cadastrado' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Entrar',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'senha'],
                properties: {
                  email: { type: 'string' },
                  senha: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Sessão iniciada' },
          400: { description: 'Validação' },
          401: { description: 'E-mail ou senha inválidos' },
        },
      },
    },
    '/grupos': {
      get: {
        summary: 'Listar grupos',
        parameters: [
          {
            name: 'cidade',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Filtro parcial de cidade (contains, case-insensitive).',
          },
          {
            name: 'categoria',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Filtro exato de categoria (equals, case-insensitive).',
          },
        ],
        responses: { 200: { description: 'Lista de grupos com criador' } },
      },
      post: {
        summary: 'Criar grupo',
        security: [{ UserId: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome', 'categoria', 'cidade', 'frequencia', 'descricao'],
                properties: {
                  nome: { type: 'string' },
                  categoria: { type: 'string' },
                  cidade: { type: 'string' },
                  frequencia: { type: 'string' },
                  descricao: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Grupo criado' },
          400: { description: 'Validação' },
          401: { description: 'Sem autenticação' },
        },
      },
    },
    '/grupos/{id}/membros': {
      get: {
        summary: 'Listar membros do grupo',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Total e lista de membros' },
          400: { description: 'Id inválido' },
          404: { description: 'Grupo não encontrado' },
        },
      },
      post: {
        summary: 'Inscrever participante no grupo',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome', 'email'],
                properties: {
                  nome: { type: 'string' },
                  email: { type: 'string' },
                },
              },
            },
          },
        },
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          201: { description: 'Participante inscrito' },
          400: { description: 'Validação ou id inválido' },
          404: { description: 'Grupo não encontrado' },
          409: { description: 'E-mail já inscrito no grupo' },
        },
      },
    },
    '/grupos/{id}': {
      delete: {
        summary: 'Excluir grupo',
        security: [{ UserId: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Grupo excluído' },
          400: { description: 'Id inválido' },
          401: { description: 'Sem autenticação' },
          403: { description: 'Não é a criadora' },
          404: { description: 'Grupo não encontrado' },
        },
      },
    },
  },
};
