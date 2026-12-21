if (!process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before running database migrations.")
}

const databaseUrl = new URL(process.env.DATABASE_URL)
const sslMode = databaseUrl.searchParams.get("sslmode")

export default {
  migrationPattern: "src/database/migrations/*",
  driver: "pg",
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 5432),
  database: decodeURIComponent(databaseUrl.pathname.slice(1)),
  username: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  ...(sslMode && sslMode !== "disable" ? { ssl: true } : {}),
}
