import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "levent_rate_limits" (
  	"key" text PRIMARY KEY NOT NULL,
  	"hits" integer DEFAULT 1 NOT NULL,
  	"expires_at" timestamp with time zone NOT NULL
  );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "levent_rate_limits" CASCADE;`)
}
