CREATE TABLE "pozycja_koszyka" (
	"user_id" text NOT NULL,
	"slug" text NOT NULL,
	"rozmiar" text NOT NULL,
	"ilosc" integer NOT NULL,
	"dodano" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pozycja_koszyka_user_id_slug_rozmiar_pk" PRIMARY KEY("user_id","slug","rozmiar")
);
--> statement-breakpoint
ALTER TABLE "pozycja_koszyka" ADD CONSTRAINT "pozycja_koszyka_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;