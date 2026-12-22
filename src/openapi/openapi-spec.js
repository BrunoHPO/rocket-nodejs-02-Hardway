const postSchema = {
  type: "object",
  required: ["id", "title", "content", "created_at", "published_at", "approved_at", "rejected_at"],
  properties: {
    id: { type: "string", maxLength: 21, example: "V1StGXR8_Z5jdHi6B-myT" },
    title: { type: "string", example: "Como organizar uma rotina de estudos" },
    content: { type: "string", example: "## Introdução\n\nConteúdo do post em Markdown." },
    created_at: { type: "string", format: "date-time" },
    published_at: { type: "string", format: "date-time", nullable: true },
    approved_at: { type: "string", format: "date-time", nullable: true },
    rejected_at: { type: "string", format: "date-time", nullable: true },
  },
};

const postDataResponse = {
  type: "object",
  required: ["data"],
  properties: {
    data: { $ref: "#/components/schemas/Post" },
  },
};

const errorResponse = {
  type: "object",
  required: ["message"],
  properties: {
    message: { type: "string", example: "Post not found" },
  },
};

const jsonResponse = (schema) => ({
  description: "Resposta JSON",
  content: {
    "application/json": {
      schema,
    },
  },
});

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Rocket02 Hardway API",
    version: "1.0.0",
    description: "API para criação, publicação e gerenciamento de posts.",
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "API Key",
        description: "Informe a API Key configurada em API_KEY.",
      },
    },
    schemas: {
      Post: postSchema,
      PostResponse: postDataResponse,
      PostsResponse: {
        type: "object",
        required: ["data"],
        properties: {
          data: {
            type: "array",
            nullable: true,
            items: { $ref: "#/components/schemas/Post" },
          },
        },
      },
      DraftRequest: {
        type: "object",
        required: ["idea"],
        properties: {
          idea: {
            type: "string",
            description: "Ideia usada pelo agente para gerar o rascunho.",
            example: "Como organizar uma rotina de estudos",
          },
        },
      },
      ErrorResponse: errorResponse,
    },
  },
  paths: {
    "/posts": {
      get: {
        summary: "Listar posts",
        description:
          "Sem include=all, lista posts publicados e aprovados. Com include=all, lista todos os posts e exige uma API Key Bearer válida.",
        security: [{ BearerAuth: [] }, {}],
        parameters: [
          {
            name: "include",
            in: "query",
            required: false,
            description: "Use all para incluir rascunhos e posts rejeitados.",
            schema: { type: "string", enum: ["all"] },
          },
        ],
        responses: {
          200: jsonResponse({ $ref: "#/components/schemas/PostsResponse" }),
          403: jsonResponse({ $ref: "#/components/schemas/ErrorResponse" }),
        },
      },
    },
    "/posts/{id}": {
      get: {
        summary: "Consultar post publicado",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", maxLength: 21 },
          },
        ],
        responses: {
          200: jsonResponse({ $ref: "#/components/schemas/PostResponse" }),
          404: jsonResponse({ $ref: "#/components/schemas/ErrorResponse" }),
        },
      },
    },
    "/posts/draft": {
      post: {
        summary: "Criar rascunho",
        description: "Gera um rascunho com o agente de IA e o persiste no banco.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DraftRequest" },
            },
          },
        },
        responses: {
          201: jsonResponse({ $ref: "#/components/schemas/PostResponse" }),
          500: jsonResponse({ $ref: "#/components/schemas/ErrorResponse" }),
        },
      },
    },
    "/posts/{id}/approve": {
      patch: {
        summary: "Aprovar e publicar post",
        description: "Define approved_at e published_at com a data e hora atuais.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", maxLength: 21 },
          },
        ],
        responses: {
          200: jsonResponse({ $ref: "#/components/schemas/PostResponse" }),
          404: jsonResponse({ $ref: "#/components/schemas/ErrorResponse" }),
        },
      },
    },
    "/posts/{id}/reject": {
      delete: {
        summary: "Rejeitar post",
        description: "Define rejected_at com a data e hora atuais. O registro permanece no banco.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string", maxLength: 21 },
          },
        ],
        responses: {
          200: jsonResponse({ $ref: "#/components/schemas/PostResponse" }),
          404: jsonResponse({ $ref: "#/components/schemas/ErrorResponse" }),
        },
      },
    },
  },
};
