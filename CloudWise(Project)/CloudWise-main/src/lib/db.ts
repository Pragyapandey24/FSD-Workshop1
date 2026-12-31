import { neon } from "@neondatabase/serverless";

export class DatabaseNotConfiguredError extends Error {
  public readonly code = "DB_NOT_CONFIGURED";

  constructor() {
    super(
      "Neon PostgreSQL is not configured. Add DATABASE_URL to your .env.local file and restart the server.",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0);
}

/**
 * Returns a Neon serverless SQL client strictly when DATABASE_URL is configured.
 * Never returns a fake/mock client or logs connection credentials.
 */
export function getNeonSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new DatabaseNotConfiguredError();
  }
  return neon(url);
}
