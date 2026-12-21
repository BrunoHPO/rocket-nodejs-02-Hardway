# rocket-nodejs-02-Hardway

rocket-nodejs-02-Hardway

Configure `DATABASE_URL` in `.env.local` with the PostgreSQL connection string. Run `npm run infra:up` to start PostgreSQL, then `npm run migrate:up` to apply pending migrations before starting the API. Use `npm run infra:down` to stop the database; its data is preserved in a Docker volume. `npm run migrate:down` rolls the database back to version 0 and drops the `posts` table, deleting its data.

## Desenvolvimento

Use `nvm use` to select the Node.js version from `.nvmrc`. Run `npm run lint` with Oxlint, `npm run format` to format files, and `npm run format:check` to verify formatting. Lefthook runs lint-staged before commits and validates commit messages using Conventional Commits.

HTTP routes are registered with `router.get` and `router.post` in `src/routes/index.js`. Handlers receive `req` and `res`; dynamic segments such as `/posts/:id` are available through `req.params`.
