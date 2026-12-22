# Rocket Node.js 02 — Hardway

API HTTP para gerar rascunhos de posts com um agente de IA, armazená-los em PostgreSQL e gerenciar sua aprovação ou rejeição.

## Stack e estrutura

- Node.js (versão indicada em `.nvmrc`) e HTTP server nativo.
- Roteador minimalista em `src/http/router.js`; os handlers ficam em `src/routes/posts.js`.
- PostgreSQL acessado com `pg`; consultas ficam em `src/repositories`.
- Geração de rascunhos com Mastra e OpenAI.
- Migrations SQL executadas com `postgrator-cli`.

## Requisitos

- Node.js e npm.
- Docker com Docker Compose para executar o PostgreSQL localmente.
- Uma chave `OPENAI_API_KEY` para gerar rascunhos.

## Configuração local

Instale e use a versão de Node definida pelo projeto:

```bash
nvm install
nvm use
```

Instale as dependências e crie o arquivo de ambiente:

```bash
npm ci
npm run env:setup
```

Edite `.env.local` e informe uma chave válida para `OPENAI_API_KEY` e uma chave secreta para `API_KEY`. O `.env.local` é local e não deve ser commitado.

Inicie o banco e aplique as migrations:

```bash
npm run infra:up
npm run migrate:up
```

Inicie a API:

```bash
npm run dev
```

A API fica disponível em `http://localhost:8080` com a configuração de exemplo.

### Setup local simplificado

```bash
npm run local:setup
```

Esse comando copia `.env.example` para `.env.local`, inicia o PostgreSQL e aplica as migrations. Ele sobrescreve `.env.local`; não o execute se esse arquivo já contiver configurações que deseja preservar.

O serviço PostgreSQL do Compose usa `postgres` como usuário, senha e nome do banco de desenvolvimento. Os dados ficam no volume `postgres_data`. `npm run infra:down` para o container sem apagar o volume; `docker compose down -v` remove o volume e os dados.

## Variáveis de ambiente

| Variável         | Uso                                           | Exemplo local                                                  |
| ---------------- | --------------------------------------------- | -------------------------------------------------------------- |
| `API_PORT`       | Porta HTTP da API                             | `8080`                                                         |
| `API_HOST`       | Interface em que a API escuta                 | `localhost`                                                    |
| `API_PROTOCOL`   | Protocolo usado na mensagem de inicialização  | `http`                                                         |
| `OPENAI_API_KEY` | Chave usada para gerar rascunhos              | `your_openai_key`                                              |
| `DATABASE_URL`   | URL de conexão PostgreSQL                     | `postgres://postgres:postgres@localhost:5432/rocket02_hardway` |
| `API_KEY`        | Bearer token que autoriza a listagem completa | `your_api_key`                                                 |

O arquivo `.env.example` contém valores locais de exemplo, não credenciais de produção. No container, `API_HOST` assume `0.0.0.0` e `API_PORT` assume `8080`. Use valores de banco e chaves apropriados para cada ambiente.

## API

Todas as respostas usam JSON. Os handlers retornam os dados no campo `data`; erros retornam um campo `message`.

A interface Swagger está disponível em [`/api/docs`](http://localhost:8080/api/docs) e a especificação OpenAPI em [`/api/docs/json`](http://localhost:8080/api/docs/json).

| Método   | Endpoint             | Comportamento                                                                                    |
| -------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| `GET`    | `/posts`             | Lista posts publicados, aprovados e não rejeitados.                                              |
| `GET`    | `/posts?include=all` | Lista todos os posts, inclusive rascunhos e rejeitados. Exige `Authorization: Bearer <API_KEY>`. |
| `GET`    | `/posts/:id`         | Retorna um post publicado, aprovado e não rejeitado.                                             |
| `POST`   | `/posts/draft`       | Gera e persiste um rascunho a partir de uma ideia.                                               |
| `PATCH`  | `/posts/:id/approve` | Aprova e publica um post existente.                                                              |
| `DELETE` | `/posts/:id/reject`  | Rejeita um post existente; não remove a linha do banco.                                          |

### Listar posts

A listagem pública retorna somente posts aprovados, publicados e não rejeitados:

```bash
curl http://localhost:8080/posts
```

Para consultar todos os posts, envie uma chave válida no header `Authorization`:

```bash
curl \
  -H "Authorization: Bearer $API_KEY" \
  "http://localhost:8080/posts?include=all"
```

Sem chave, com chave inválida ou sem `API_KEY` configurada, `include=all` retorna `403 Forbidden`. Sem esse parâmetro, a listagem continua pública e filtrada.

### Consultar um post

```bash
curl http://localhost:8080/posts/POST_ID
```

O identificador é um path parameter. Posts inexistentes ou que não estejam publicados e aprovados retornam `404`.

### Criar um rascunho

O endpoint chama o agente de IA e requer `OPENAI_API_KEY`:

```bash
curl -X POST http://localhost:8080/posts/draft \
  -H "Content-Type: application/json" \
  -d '{"idea":"Como organizar uma rotina de estudos"}'
```

Sucesso retorna `201 Created` com o post criado. O corpo esperado contém a propriedade `idea`.

### Aprovar um post

```bash
curl -X PATCH http://localhost:8080/posts/POST_ID/approve
```

Define `approved_at` e `published_at` com a data e hora atuais, e limpa `rejected_at`. Retorna o post atualizado ou `404` se o ID não existir.

### Rejeitar um post

```bash
curl -X DELETE http://localhost:8080/posts/POST_ID/reject
```

Define `rejected_at` com a data e hora atuais e limpa `approved_at` e `published_at`. Apesar do método `DELETE`, o registro é mantido no banco. Retorna o post atualizado ou `404` se o ID não existir.

### Formato e estados do post

Um post contém `id`, `title`, `content`, `created_at`, `published_at`, `approved_at` e `rejected_at`. `content` é produzido em Markdown. Datas são retornadas em ISO 8601; campos de estado podem ser `null`.

Rascunhos são criados sem aprovação ou publicação. A aprovação publica o post; a rejeição o retira da listagem pública, mas mantém seus dados. Quando uma listagem não encontra posts, a implementação atual retorna `data: null`.

**Atenção:** por enquanto, `API_KEY` protege somente `GET /posts?include=all`. As rotas de criação, aprovação, rejeição e consulta por ID não têm autenticação própria. Não exponha essas rotas publicamente em produção sem adicionar a proteção adequada.

## Banco de dados e migrations

O schema inicial está em `src/database/migrations/001.do.create-posts-table.sql`. O Postgrator registra o estado das migrations em `schemaversion`.

```bash
npm run migrate:up
```

Execute o comando antes de iniciar a API em um banco novo e sempre que houver migrations pendentes. `npm run migrate:down` volta à versão `0`; a migration de rollback remove a tabela `posts` e apaga os dados. Use esse comando somente quando essa perda for intencional.

`docker-compose.yml` inicia apenas o PostgreSQL; a aplicação não é iniciada pelo Compose.

## Desenvolvimento

Os testes unitários não precisam de banco. Os testes de integração e E2E usam PostgreSQL real e exigem um banco exclusivo para testes, com nome terminado em `_test`; eles inserem e removem apenas os próprios registros.

```bash
npm run infra:up
docker compose exec postgres createdb -U postgres rocket02_hardway_test
cp .env.test.example .env.test
npm run migrate:test
```

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` executa as três categorias. Os testes E2E passam pela API HTTP com Supertest e substituem somente a geração externa de conteúdo; persistência e consultas continuam usando PostgreSQL. `npm run test:integration` e `npm run test:e2e` carregam `.env.test`.

Lefthook executa `lint-staged` antes dos commits e o Commitlint valida mensagens no formato Conventional Commits.

```bash
npm run lint
npm run lint:fix
npm run format
npm run format:check
```

## Build e publicação para produção

O Dockerfile usa Node 26, instala apenas dependências de produção e executa a aplicação como usuário não root. Arquivos `.env*`, `node_modules`, `.git` e testes são excluídos do contexto de build pelo `.dockerignore`.

Gere a imagem local:

```bash
npm run build
```

O comando cria `rocket02-hardway:latest`. O container escuta em `0.0.0.0:8080`. Forneça `OPENAI_API_KEY`, `DATABASE_URL` e `API_KEY` em runtime; não grave segredos na imagem.

Exemplo de execução com um arquivo de ambiente de produção armazenado fora do repositório:

```bash
docker run -d \
  --name rocket02-hardway \
  --restart unless-stopped \
  -p 8080:8080 \
  --env-file /caminho/seguro/rocket02.env \
  rocket02-hardway:latest
```

Garanta que esse arquivo use `API_HOST=0.0.0.0` e que o `DATABASE_URL` aponte para um servidor PostgreSQL acessível a partir do container. Dentro de um container, `localhost` aponta para o próprio container, não para o host ou outro container.

Antes de publicar uma nova versão, aplique as migrations pendentes no banco de produção a partir de um ambiente seguro que tenha as dependências de desenvolvimento instaladas. O container de aplicação contém somente as dependências de produção.

Exemplo de publicação em um registry Docker Hub:

```bash
docker login
docker tag rocket02-hardway:latest <usuario>/rocket02-hardway:1.0.0
docker push <usuario>/rocket02-hardway:1.0.0
```

Use uma tag de versão para releases e configure a plataforma de produção para fornecer as variáveis secretas e executar a imagem publicada.
