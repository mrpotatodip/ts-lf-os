ALTER TABLE "pages" ADD COLUMN "tags" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "screen" text DEFAULT 'live' NOT NULL;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_screen_known" CHECK ("pages"."screen" in ('live', 'preview'));