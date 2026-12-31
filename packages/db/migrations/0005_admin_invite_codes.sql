CREATE TABLE "invite_codes" (
	"code" text PRIMARY KEY NOT NULL,
	"host_account_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"spent_at" timestamp with time zone,
	"spent_by_account_id" text,
	CONSTRAINT "invite_codes_spent_whole" CHECK (("invite_codes"."spent_at" is null) = ("invite_codes"."spent_by_account_id" is null))
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "is_admin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_host_account_id_user_id_fk" FOREIGN KEY ("host_account_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite_codes" ADD CONSTRAINT "invite_codes_spent_by_account_id_user_id_fk" FOREIGN KEY ("spent_by_account_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;