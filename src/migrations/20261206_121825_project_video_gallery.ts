import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_project_videos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__project_videos_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "project_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"description" varchar,
  	"poster_id" integer,
  	"provenance" varchar,
  	"real_project_confirmed" boolean DEFAULT false,
  	"rights_confirmed" boolean DEFAULT false,
  	"transcript" varchar,
  	"contains_speech" boolean DEFAULT false,
  	"captions_vtt" varchar,
  	"verified" boolean DEFAULT false,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_project_videos_status" DEFAULT 'draft',
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "_project_videos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_description" varchar,
  	"version_poster_id" integer,
  	"version_provenance" varchar,
  	"version_real_project_confirmed" boolean DEFAULT false,
  	"version_rights_confirmed" boolean DEFAULT false,
  	"version_transcript" varchar,
  	"version_contains_speech" boolean DEFAULT false,
  	"version_captions_vtt" varchar,
  	"version_verified" boolean DEFAULT false,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__project_videos_v_version_status" DEFAULT 'draft',
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "projects_rels" ADD COLUMN "project_videos_id" integer;
  ALTER TABLE "_projects_v_rels" ADD COLUMN "project_videos_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "project_videos_id" integer;
  ALTER TABLE "project_videos" ADD CONSTRAINT "project_videos_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_videos_v" ADD CONSTRAINT "_project_videos_v_parent_id_project_videos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."project_videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_project_videos_v" ADD CONSTRAINT "_project_videos_v_version_poster_id_media_id_fk" FOREIGN KEY ("version_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "project_videos_slug_idx" ON "project_videos" USING btree ("slug");
  CREATE INDEX "project_videos_poster_idx" ON "project_videos" USING btree ("poster_id");
  CREATE INDEX "project_videos_updated_at_idx" ON "project_videos" USING btree ("updated_at");
  CREATE INDEX "project_videos_created_at_idx" ON "project_videos" USING btree ("created_at");
  CREATE INDEX "project_videos__status_idx" ON "project_videos" USING btree ("_status");
  CREATE UNIQUE INDEX "project_videos_filename_idx" ON "project_videos" USING btree ("filename");
  CREATE INDEX "_project_videos_v_parent_idx" ON "_project_videos_v" USING btree ("parent_id");
  CREATE INDEX "_project_videos_v_version_version_slug_idx" ON "_project_videos_v" USING btree ("version_slug");
  CREATE INDEX "_project_videos_v_version_version_poster_idx" ON "_project_videos_v" USING btree ("version_poster_id");
  CREATE INDEX "_project_videos_v_version_version_updated_at_idx" ON "_project_videos_v" USING btree ("version_updated_at");
  CREATE INDEX "_project_videos_v_version_version_created_at_idx" ON "_project_videos_v" USING btree ("version_created_at");
  CREATE INDEX "_project_videos_v_version_version__status_idx" ON "_project_videos_v" USING btree ("version__status");
  CREATE INDEX "_project_videos_v_version_version_filename_idx" ON "_project_videos_v" USING btree ("version_filename");
  CREATE INDEX "_project_videos_v_created_at_idx" ON "_project_videos_v" USING btree ("created_at");
  CREATE INDEX "_project_videos_v_updated_at_idx" ON "_project_videos_v" USING btree ("updated_at");
  CREATE INDEX "_project_videos_v_latest_idx" ON "_project_videos_v" USING btree ("latest");
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_project_videos_fk" FOREIGN KEY ("project_videos_id") REFERENCES "public"."project_videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_project_videos_fk" FOREIGN KEY ("project_videos_id") REFERENCES "public"."project_videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_project_videos_fk" FOREIGN KEY ("project_videos_id") REFERENCES "public"."project_videos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_rels_project_videos_id_idx" ON "projects_rels" USING btree ("project_videos_id");
  CREATE INDEX "_projects_v_rels_project_videos_id_idx" ON "_projects_v_rels" USING btree ("project_videos_id");
  CREATE INDEX "payload_locked_documents_rels_project_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("project_videos_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "project_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_project_videos_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_rels" DROP CONSTRAINT "projects_rels_project_videos_fk";
  
  ALTER TABLE "_projects_v_rels" DROP CONSTRAINT "_projects_v_rels_project_videos_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_project_videos_fk";
  
  DROP INDEX "projects_rels_project_videos_id_idx";
  DROP INDEX "_projects_v_rels_project_videos_id_idx";
  DROP INDEX "payload_locked_documents_rels_project_videos_id_idx";
  ALTER TABLE "projects_rels" DROP COLUMN "project_videos_id";
  ALTER TABLE "_projects_v_rels" DROP COLUMN "project_videos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "project_videos_id";
  DROP TABLE "project_videos" CASCADE;
  DROP TABLE "_project_videos_v" CASCADE;
  DROP TYPE "public"."enum_project_videos_status";
  DROP TYPE "public"."enum__project_videos_v_version_status";`)
}
