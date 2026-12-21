# rocket-nodejs-02-Hardway
rocket-nodejs-02-Hardway

Configure `DATABASE_URL` in `.env.local` with the PostgreSQL connection string. Run `npm run infra:up` to start PostgreSQL, then `npm run migrate:up` to apply pending migrations before starting the API. Use `npm run infra:down` to stop the database; its data is preserved in a Docker volume. `npm run migrate:down` rolls the database back to version 0 and drops the `posts` table, deleting its data.
