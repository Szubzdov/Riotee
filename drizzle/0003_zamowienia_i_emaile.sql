CREATE TABLE "email" (
	"id" text PRIMARY KEY NOT NULL,
	"rodzaj" text NOT NULL,
	"adres" text NOT NULL,
	"temat" text NOT NULL,
	"html" text NOT NULL,
	"tekst" text NOT NULL,
	"naglowki" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"stan" text DEFAULT 'czeka' NOT NULL,
	"blad" text,
	"utworzono" timestamp with time zone DEFAULT now() NOT NULL,
	"wyslano" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "grafika_zamowienia" (
	"pozycja_id" text NOT NULL,
	"id" text NOT NULL,
	"typ" text NOT NULL,
	"dane" "bytea" NOT NULL,
	CONSTRAINT "grafika_zamowienia_pozycja_id_id_pk" PRIMARY KEY("pozycja_id","id")
);
--> statement-breakpoint
CREATE TABLE "pozycja_zamowienia" (
	"id" text PRIMARY KEY NOT NULL,
	"zamowienie_id" text NOT NULL,
	"kolejnosc" integer NOT NULL,
	"slug" text NOT NULL,
	"nazwa" text NOT NULL,
	"typ" text NOT NULL,
	"rozmiar" text NOT NULL,
	"ilosc" integer NOT NULL,
	"cena" integer NOT NULL,
	"projekt" jsonb,
	"miniatura" "bytea"
);
--> statement-breakpoint
CREATE TABLE "subskrybent" (
	"email" text PRIMARY KEY NOT NULL,
	"stan" text DEFAULT 'czeka' NOT NULL,
	"token" text NOT NULL,
	"link_wyslano" timestamp with time zone DEFAULT now() NOT NULL,
	"potwierdzono" timestamp with time zone,
	"wypisano" timestamp with time zone,
	CONSTRAINT "subskrybent_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "zamowienie" (
	"id" text PRIMARY KEY NOT NULL,
	"numer" integer GENERATED ALWAYS AS IDENTITY (sequence name "zamowienie_numer_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"klucz" text NOT NULL,
	"user_id" text,
	"status" text DEFAULT 'nowe' NOT NULL,
	"email" text NOT NULL,
	"imie" text NOT NULL,
	"telefon" text NOT NULL,
	"ulica" text NOT NULL,
	"kod" text NOT NULL,
	"miasto" text NOT NULL,
	"uwagi" text NOT NULL,
	"suma" integer NOT NULL,
	"utworzono" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "zamowienie_numer_unique" UNIQUE("numer"),
	CONSTRAINT "zamowienie_klucz_unique" UNIQUE("klucz")
);
--> statement-breakpoint
ALTER TABLE "grafika_zamowienia" ADD CONSTRAINT "grafika_zamowienia_pozycja_id_pozycja_zamowienia_id_fk" FOREIGN KEY ("pozycja_id") REFERENCES "public"."pozycja_zamowienia"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pozycja_zamowienia" ADD CONSTRAINT "pozycja_zamowienia_zamowienie_id_zamowienie_id_fk" FOREIGN KEY ("zamowienie_id") REFERENCES "public"."zamowienie"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zamowienie" ADD CONSTRAINT "zamowienie_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "email_utworzono" ON "email" USING btree ("utworzono");--> statement-breakpoint
CREATE INDEX "pozycja_zamowienia_zamowienie_id" ON "pozycja_zamowienia" USING btree ("zamowienie_id");--> statement-breakpoint
CREATE INDEX "zamowienie_utworzono" ON "zamowienie" USING btree ("utworzono");--> statement-breakpoint
CREATE INDEX "zamowienie_email" ON "zamowienie" USING btree ("email");