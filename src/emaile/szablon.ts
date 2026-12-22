import "server-only";
import { ADRES_LOGO } from "./logo";

/* Emaile mają własny, prosty HTML: tabele i style wpisane w znaczniki, bo Gmail i Outlook
   nie obsługują nowszego CSS. Fontów marki nie da się w nich wczytać, stąd Arial. */

export type Tresc = { temat: string; html: string; tekst: string };

/** Adres sklepu do linków w emailach. */
export function adresStrony(sciezka: string) {
  return new URL(sciezka, process.env.BETTER_AUTH_URL || "http://localhost:3000").href;
}

/** Tekst od klienta nie może zmienić się w HTML. */
export function bezpieczny(tekst: string) {
  return tekst
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function akapit(html: string) {
  return `<p style="margin:0 0 16px;font-size:16px;line-height:1.55">${html}</p>`;
}

export function przycisk(napis: string, adres: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr>
<td bgcolor="#d9f529" style="border-radius:8px"><a href="${bezpieczny(adres)}" style="display:inline-block;padding:15px 24px;font-size:16px;font-weight:bold;color:#202022;text-decoration:none">${napis}</a></td>
</tr></table>`;
}

/** Wspólny wygląd wszystkich emaili: czarny pasek z nazwą, treść i stopka. */
export function uloz({
  tytul,
  zapowiedz,
  tresc,
  stopka,
}: {
  tytul: string;
  /** Krótki tekst, który skrzynka pokazuje obok tematu. */
  zapowiedz: string;
  tresc: string;
  stopka: string;
}) {
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${tytul}</title>
</head>
<body style="margin:0;padding:0;background:#e6e1d6">
<div style="display:none;max-height:0;overflow:hidden">${zapowiedz}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#e6e1d6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Arial,Helvetica,sans-serif;color:#202022">
<tr><td bgcolor="#202022" style="padding:16px 28px;border-radius:8px 8px 0 0"><img src="${ADRES_LOGO}" width="126" height="84" alt="RIOTEE" style="display:block;border:0;font-size:28px;font-weight:bold;color:#d9f529"></td></tr>
<tr><td bgcolor="#ffffff" style="padding:32px 28px 20px">
<h1 style="margin:0 0 18px;font-size:26px;line-height:1.25">${tytul}</h1>
${tresc}
</td></tr>
<tr><td bgcolor="#f5f1e8" style="padding:20px 28px;border-radius:0 0 8px 8px;font-size:13px;line-height:1.5;color:#55555a">${stopka}</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
}
