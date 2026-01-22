export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Resto Prototype API',
    version: '1.0.0'
  },
  servers: [{ url: 'http://localhost:4000' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {
    '/api/auth/login': {
      post: {
        summary: 'Login staff/manager',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: { '200': { description: 'OK' }, '401': { description: 'Invalid credentials' } }
      }
    },
    '/api/categories': {
      get: { summary: 'List categories', responses: { '200': { description: 'OK' } } },
      post: { summary: 'Create category', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } }
    },
    '/api/products': {
      get: { summary: 'List products', responses: { '200': { description: 'OK' } } },
      post: { summary: 'Create product', security: [{ bearerAuth: [] }], responses: { '201': { description: 'Created' } } }
    },
    '/api/orders': {
      post: { summary: 'Create order (client)', responses: { '201': { description: 'Created' } } },
      get: { summary: 'List orders (staff)', security: [{ bearerAuth: [] }], responses: { '200': { description: 'OK' } } }
    },
    '/api/orders/{id}': {
      get: {
        summary: 'Get order',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } }
      }
    },
    '/api/orders/{id}/status': {
      patch: {
        summary: 'Update order status (staff)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } }
      }
    }
  }
};
