export function assertTestDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required for database tests. Configure it in .env.test.");
  }

  const databaseName = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));

  if (!databaseName.endsWith("_test")) {
    throw new Error("Database tests require a dedicated database whose name ends with _test.");
  }
}
