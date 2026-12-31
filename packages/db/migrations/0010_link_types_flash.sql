ALTER TABLE "links" DROP CONSTRAINT "links_type_known";--> statement-breakpoint
ALTER TABLE "links" DROP CONSTRAINT "links_animation_known";--> statement-breakpoint
ALTER TABLE "links" ADD CONSTRAINT "links_type_known" CHECK ("links"."type" in ('link', 'popup', 'youtube', 'text', 'featured', 'section', 'mallow'));--> statement-breakpoint
ALTER TABLE "links" ADD CONSTRAINT "links_animation_known" CHECK ("links"."animation" in ('none', 'heartbeat', 'flash'));