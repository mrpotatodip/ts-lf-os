DROP INDEX "pages_username_lower_unique";--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "capital_twin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "pages_username_unique" ON "pages" USING btree ("username");--> statement-breakpoint
CREATE INDEX "pages_username_lower_index" ON "pages" USING btree (lower("username"));--> statement-breakpoint
CREATE UNIQUE INDEX "pages_username_lower_unique" ON "pages" USING btree (lower("username")) WHERE not "pages"."capital_twin";