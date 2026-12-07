import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "prefix" varchar DEFAULT 'media';
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;
  ALTER TABLE "project_videos" ADD COLUMN "prefix" varchar DEFAULT 'project-videos';
  ALTER TABLE "project_videos" ADD COLUMN "_objectkey" varchar;
  ALTER TABLE "_project_videos_v" ADD COLUMN "version_prefix" varchar DEFAULT 'project-videos';
  ALTER TABLE "_project_videos_v" ADD COLUMN "version__objectkey" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP COLUMN "prefix";
  ALTER TABLE "media" DROP COLUMN "_objectkey";
  ALTER TABLE "project_videos" DROP COLUMN "prefix";
  ALTER TABLE "project_videos" DROP COLUMN "_objectkey";
  ALTER TABLE "_project_videos_v" DROP COLUMN "version_prefix";
  ALTER TABLE "_project_videos_v" DROP COLUMN "version__objectkey";`)
}
