# ADR 0028 — Internacionalització: català, castellà i anglès, idioma per entitat

- **Estat:** acceptat
- **Data:** 2026-11-23
- **Relacionat:** [0001](0001-multi-tenant-una-app.md), [0005](0005-avis-anulacio-coordinador.md), [0015](0015-capcaleres-i-openapi-produccio.md), [0026](0026-avisos-web-push-i-reserva-sota-control.md), [0027](0027-persones-previstes-no-assistencia-real.md)

## Context

L’app només existia en català, amb els textos escampats pel frontend i pel backend (errors, correus, avisos i Web Push). Algunes entitats volen treballar en castellà o en anglès. Una entitat és un grup: totes les persones que hi treballen han de veure el mateix idioma als avisos i a la pantalla, i el mateix text a les comunicacions que es generen per a una altra persona (un avís al coordinador, una invitació).

## Decisió

- **Idiomes:** `ca` (original i referència semàntica), `es`, `en`. Una llista tancada (`backend/app/domain/locale.py`, `frontend/src/i18n/idiomes.ts`). Afegir-ne un exigeix un catàleg complet i una migració de dades si cal.
- **L’idioma és una propietat de l’entitat** (`entities.locale`, per defecte `ca`; migració `0013_entity_locale`). Les entitats existents queden en català. Tothom qui hi té sessió veu aquest idioma. Només el **responsable** el canvia (`PATCH /entitat/idioma`, acció `CANVIAR_IDIOMA`), des de **Tria l’idioma** (`/entitat/idioma`).
- **No hi ha** selector d’idioma per persona, detecció per `Accept-Language` ni traducció automàtica en execució.
- **Backend:** el codi retorna `{detail, code}`; els textos viuen en catàlegs per idioma a `backend/app/i18n/` (`ca`, `es`, `en`). L’idioma d’una petició és el de l’entitat de la sessió; en rutes públiques, la capçalera `X-Espais-Idioma`; si no, `ca`. Mai `Accept-Language`. Correus, avisos in-app i Web Push es redacten amb l’idioma de l’entitat del destinatari (la càrrega de la notificació en guarda el `locale`; el Web Push porta `lang`). Les dates dels textos es redacten segons l’idioma, sense ISO cru. Els enllaços dels correus afegeixen `?idioma=xx` quan no és `ca`.
- **Frontend:** mòdul propi i sense dependències (`frontend/src/i18n`): `t(clau, paràmetres)`, `tp(clau, n)` (plurals amb `Intl.PluralRules`), `idioma` reactiu, `etiquetaLocale` per a `Intl` (`ca-ES`, `es-ES`, `en-GB`). No s’usa `vue-i18n`: la CSP de l’ADR 0015 no admet `unsafe-eval` i el cost no es justifica. Els catàlegs són per àrea (`i18n/areas/*.ts`) i `definirMissatges` comprova en compilació que `es` i `en` tenen les claus del català. El client envia `X-Espais-Idioma` a totes les peticions.
- **Abans de tenir sessió** (landing, login, alta, recuperació, verificació, invitació) l’idioma és, per ordre: el de la invitació, el de `?idioma=` a l’enllaç, l’últim idioma d’entitat recordat en aquest navegador (`localStorage["espais.idioma"]`), el català. L’alta té un selector que fixa l’idioma de l’entitat nova. Amb sessió iniciada mana l’entitat i `?idioma=` s’ignora. `espais.idioma` és una preferència tècnica exempta, descrita a la política de cookies.
- **Terminologia** (cap sinònim):

| Català | Castellà | Anglès |
|---|---|---|
| entitat | entidad | organisation |
| responsable | responsable | manager |
| coordinador | coordinador | coordinator |
| espai | espacio | space |
| reserva | reserva | booking |
| persones previstes | personas previstas | expected people |
| aforament | aforo | capacity |
| avís | aviso | notice |

- **Dades dels usuaris no es tradueixen**, amb una excepció: noms d’entitat, d’espai, de coordinador, motius d’anul·lació i tipologia es mostren tal com s’han escrit. **L’equipament** dels espais és text lliure, però els termes habituals («Peses», «Bicicletes», «Pissarra»…) es mostren en l’idioma de l’entitat amb un diccionari tancat i revisat (`frontend/src/i18n/equipament.ts`): no és traducció automàtica. Se separa per coma, punt i coma o salt de línia; un terme que no hi és, o ja és de l’idioma de destí, es mostra tal com s’ha escrit; el valor desat no es modifica. Afegir un terme és afegir una fila al diccionari amb les tres formes.

## Límits coneguts

- `index.html`, `<meta description>` i el manifest de la PWA (`lang`, `description`) són estàtics i en català.
- Les captures de la landing són en català.
- Un navegador sense `localStorage` mostra les pantalles públiques en català.
- L’alta d’una entitat en un idioma sense un responsable que el parli no ho comprova: és responsabilitat de qui l’escull.
- `Intl.DateTimeFormat` i `Intl.ListFormat` depenen de les dades del navegador; el backend usa taules pròpies (sense `locale` del sistema).

## Conseqüències

- Cada text nou d’UI, error de l’API o comunicació té claus als tres idiomes; els tests de paritat (`frontend/src/i18n/i18n.spec.ts`, `backend/tests/test_i18n_catalog.py`) fallen si en falta una o no coincideixen els `{paràmetres}`.
- Un error nou al backend porta un `code` estable i una entrada als tres catàlegs; el frontend ja no depèn del text de l’error per decidir.
- Els tests i els textos de referència continuen escrits en català: és l’idioma per defecte.

## Alternatives rebutjades

- Idioma per persona: obliga a tractar l’idioma de cada destinatari als correus i als avisos i fa que dues persones d’una entitat vegin textos diferents sobre la mateixa reserva.
- Detecció pel navegador: no és predictible per a l’entitat i barreja idiomes dins del mateix grup.
- `vue-i18n`: compilació de missatges en execució incompatible amb la CSP estricta; dependència nova per a una necessitat petita.
- Traducció automàtica en execució: cost, latència, privacitat i terminologia inestable.
