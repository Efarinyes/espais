# UI / UX (mobile-first)

Skill: `ui-ux-mobile`. Front: [11-stack.md](11-stack.md).

## Principis

- Dissenyar primer per amplada ~360–430px; millorar en escriptori (llistes en taula, calendari més ample).
- Fluxos curts: registre en una pantalla; reserva en pocs passos.
- Empty states amb una sola CTA clara.
- Confirmació explícita a anul·lacions (conseqüència: s’avisa el coordinador).
- Quatre paletes mediterrànies de l’entitat (les tria el responsable; no per tipologia). Mode clar/fosc personal al capçal. No tema “futbol” vs “teatre”.
- Glossari català a totes les cadenes. A la UI, l’anàlisi d’ús es diu **Estadístiques**.

## Design tokens

DaisyUI, ADR [0011](adr/0011-paleta-entitat-mode-personal.md) (esmena de [0010](adr/0010-aparença-paleta-mode.md)) i hex aprovats a l’ADR [0020](adr/0020-paletes-aprovades.md). Defecte **Mar i cel** clar. Lletra **Montserrat** (local, `@fontsource/montserrat`, pesos 400–700; no Google Fonts). Radi 12px, toc ≥ 44px (`min-h-11`). Èxit, avís, error i informació són comuns a les quatre famílies. Daurats, grocs, llimona i pedra porten text fosc, i una vora més fosca quan el farcit no es separa sol del fons. El capçal només té Clar / Fosc; els colors de l’app es trien al tauler del responsable (columna lateral). La landing (sense sessió) usa Mar i cel.

- Mar i cel: primari `#1B4F86`, secundari `#2478A8`, accent `#5B767E`, fons `#F3F6F6`.
- Camps i cereals: primari `#D4AE3A`, secundari `#8E5A38`, accent `#E6D3A4`, fons `#F7F1DC`.
- Cítrics i sol: primari `#C25116`, secundari `#9AD040`, accent `#F0D030`, fons `#FFF6D4`.
- Vinyes vora al mar: primari `#2F6B58`, secundari `#2F7480`, accent `#C9BBA6`, fons `#F3F1EA`. Els identificadors segueixen sent `vinyes` i `vinyes-dark`.

Els hex complets, el mode fosc i els semàntics són a [`ux/colors/PROPOSTA-PALETES.md`](ux/colors/PROPOSTA-PALETES.md).

Contrast WCAG AA en text normal. Focus visible. Labels lligades als inputs. Errors al costat del camp, no només toast.

**Proposta visual adoptada (2026-12-30).** L’ADR [0029](adr/0029-proposta-visual-identitat.md) esmena la correspondència de superfícies de l’ADR 0020: capçal, lateral, targetes i gràfics fan servir `raised`, i els títols del contingut, `base-content`. No canvien els hex, les paletes ni els colors del calendari. Vores decoratives fines, fons suaus derivats dels tokens, radi de 12 px i ombra lleu; camps amb vora `base-300` i focus `heading`. El logotip és el vector en minúscules de la proposta, amb versió negativa segons el fons (capçal o peu); favicon i icones de la PWA es mantenen. Les icones dels botons són SVG locals decoratius amb `currentColor`: el text, l’ordre, la destinació i els noms accessibles es conserven. Els estils s’apliquen a classes estables de component, no als selectors estructurals de la capa de revisió del ZIP.

**Peu de pàgina.** Fa servir `bg-neutral` i `text-neutral-content`, que ja existeixen als vuit temes (sense hex ni token nous). És l’únic parell que el separa dels fons de pàgina (`base-100` / `base-200`) en tots els temes: entre 11,2 i 15,2 : 1 de contrast amb aquests dos fons, i el mateix rang (11,2 a 15,2 : 1) per al text sobre el peu. `primary` no serveix: a «Camps i cereals» només arriba a 1,9 : 1 i a «Cítrics i sol» a 4,3 : 1. En clar, el peu és el to fosc del tema; en fosc, el to clar. El focus dels enllaços del peu és un contorn `neutral-content`, perquè el color de focus general (`--color-heading`) no es veuria sobre el peu.

## Pantalles clau

| Pantalla | Rol | Empty / error |
|---|---|---|
| Landing (`/` sense sessió) | visitant | capçal amb registre i sessió; cos informatiu |
| Registre | nou | validació inline |
| Inici responsable | responsable | tauler amb lateral; empty d’espais amb una sola CTA |
| Tria els colors | responsable | paleta al centre del tauler |
| Espais | responsable | CTA alta |
| Nova reserva | coordinador | cap espai → copy de contactar responsable |
| Les meves reserves | coordinador | encara no n’hi ha |
| Govern de reserves | responsable | encara no n’hi ha |
| Avís de modificació o anul·lació | coordinador | etiqueta Modificada / Anul·lada, «No llegit», detall, enllaç a la reserva |
| Avisos enviats | responsable | estat de lectura de cada avís (`/avisos-enviats`); targetes en una columna (dues des de ~576 px d’ample de contingut) i taula des de ~768 px |
| Estadístiques | responsable | període sense dades; mostra d’exemple opcional |

El menú d’**Avisos** només el veu el coordinador, amb un indicador de pendents al menú i un bàner a les pantalles del tauler mentre n’hi ha de sense llegir. Les notificacions del navegador només es demanen amb un clic a «Activa les notificacions» (a `/avisos`); a iOS cal instal·lar abans l’app a la pantalla d’inici. Una reserva modificada o anul·lada pel responsable mostra al coordinador que ja no la pot canviar. Sense sessió, `/` és una landing merament informativa: hero a ple ample (problema i solució, fons en carrusel de fotos de sales) i «Com funciona» amb captures de l’app. **Registra l’entitat** i **Inicia sessió** van al capçal, no al cos. El títol és «Qui té la sala, a quina hora, qui vindrà?». A la primera visita, si l’avís no s’ha tancat, la landing el mostra a baix (`#nota-funcio`, sense la paraula cookie a l’id ni a les classes: EasyList Cookie, activa per defecte a Brave, amaga `#avis-cookies`) amb un enllaç a `/politica-de-cookies`; es pot tancar i no torna a sortir. No demana acceptació ni rebuig, perquè només hi ha tecnologies exemptes. El peu de totes les pantalles enllaça la mateixa política. El valor «tancat» de `espais.avis-cookies` no és un consentiment: si més endavant hi hagués una tecnologia no exempta, caldria un avís amb acceptar i rebutjar al mateix nivell, sense carregar-la abans. En pantalles petites, aquesta pàgina no mostra Clar / Fosc. Amb sessió, el capçal és el mateix per als dos rols: logo Espais (la icona `icon.svg` i el nom, un sol enllaç a la pàgina principal: `/espais` amb sessió i `/` sense) i Clar / Fosc, també al telèfon. El capçal no duu la paraula «Menú» ni una insígnia de rol. Els dos entren a `/espais`. El lateral mostra el nom de l’entitat i, separat del menú, la salutació **Hola,** + el nom de la persona (sense tipologia ni etiqueta de rol). El responsable hi té Espais, Calendari i Avisos enviats; **Estadístiques**, **Convida coordinadors** i **Tria els colors** van agrupats sota el títol Administració, que es destaca com a secció (majúscules, color primari i barra vertical) perquè no es confongui amb els enllaços, i **Surt** queda al final, separat. El coordinador hi té Espais, Calendari, Avisos i **Surt**, i no veu les opcions del responsable. Per sota de `lg` (1024 px) un botó que diu **Menú** i el nom de l’entitat obre un calaix fix ancorat a l’esquerra, a tota l’alçada i amb fons de cobertura; no empeny el contingut. A `lg` el lateral continua visible. El contingut queda a la dreta a escriptori i a sota a pantalla estreta. El peu és una franja a ample complet amb el parell `neutral` / `neutral-content` del tema (vegeu Design tokens): el logo d’Espais (icona i nom, enllaç a la pàgina principal, el mateix component que el capçal), l’any i l’autor, i l’enllaç a la política de cookies. No diu «codi obert» ni «ús intern». El calendari mostra els dies oberts de les sales de la vista. Les del coordinador són la sala seleccionada o, sense sala, totes les actives. Les del responsable són totes les actives, o només la sala de `?espai=` si n’ha triat una; sense el paràmetre, la vista continua sent de tota l’entitat. El responsable pot triar un coordinador de l’entitat amb `?coordinador=`, un desplegable i no un text. Sense tria es veuen totes les reserves. El coordinador no té aquest desplegable. Graella i Llista mostren el mateix rang i el mateix àmbit; la Llista no presenta una càrrega fallida com si no hi hagués reserves. La graella va de mitja hora abans de l’obertura més d’hora a mitja hora després del tancament més tard d’aquestes sales: a la setmana, de tots els dies; en un dia (el telèfon), només d’aquell dia. Els 30 minuts s’apliquen una sola vegada, sense arrodonir (18:00–21:00 i 19:00–22:30 es veuen de 17:30 a 23:00). Schedule-X fa servir aquest mateix rang (ADR [0013](adr/0013-pedac-schedule-x-limits-minuts.md)). El gris és només el que queda fora de la franja reservable. Un tancament a les 23:59 acaba la graella a les 24:00. Un dia es mostra si hi ha almenys una sala oberta (la seleccionada, si el coordinador n’ha triat una). El dia seleccionat no es pinta sencer. Al telèfon s’obre en un dia i a l’ordinador en una setmana. La caixa cap a la pantalla i, si l’horari és llarg, el desplaçament és dins el calendari. La casella mostra un text curt: sense sala, l’espai a la reserva del coordinador; amb sala, «Teva» a la seva i «Ocupat» a la d’un altre; el nom del coordinador, a la del responsable. L’ocupada porta un tramat de bloqueig propi. El text llarg es talla amb punts suspensius; el nom sencer es llegeix en obrir la reserva. El color és la sala. Dues sales actives de l’entitat no comparteixen color mentre n’hi hagi vuit o menys: el to preferit surt de l’id i, si dues el voldrien, la de l’id més gran passa al següent to lliure. Al calendari del responsable, el coordinador s’identifica pel nom escrit a la reserva. No hi ha llegenda de coordinadors ni tramat de persona. El coordinador no veu tramats ni el nom d’un altre. Sense sala, el títol del coordinador és «Les meves reserves» i només hi veu les seves. Amb una sala, el títol és «Disponibilitat — [sala]» i només hi ha la disponibilitat d’aquella sala: les alienes diuen «Ocupat» i no es poden triar; les pròpies diuen «Teva» i es poden obrir. El responsable manté «Totes les reserves» i, amb filtre, «Reserves de [espai]». El coordinador crea des d’una franja lliure o amb **Nova reserva** (espai, dia, hora i les durades ja vigents); el responsable no veu aquesta acció. La targeta d’espai del responsable continua dient «Calendari» i obre el calendari sense filtrar la sala. Arrossegar una reserva es manté on la pantalla ho permet. En clicar-la es pot canviar el dia (només els dies en què la sala es pot reservar), l’hora i el nombre d’assistents; la durada es manté. El coordinador anul·la la seva; el responsable anul·la qualsevol i el coordinador rep l’avís. Si el navegador ho permet, hi ha el botó «Instal·la». A l’iPhone s’explica: Comparteix i, després, Afegeix a la pantalla d’inici.

## Idioma

Tota la UI surt de `t()`/`tp()` (`frontend/src/i18n`); cap literal en una vista o composable. Text nou = claus als tres idiomes a `i18n/areas/`. Els textos han de poder créixer (l’anglès i el castellà són més llargs): res de amplades fixes en botons ni etiquetes. Les dates i els nombres fan servir `etiquetaLocale`. Vegeu l’ADR [0028](adr/0028-internacionalitzacio-idioma-per-entitat.md).

## Patrons Vue

- Vistes primes; lògica a composables.
- Un formulari = un composable de validació + servei injectat. Això no obliga a partir un composable només perquè és llarg.
- Estats de càrrega i error primers, no pantalles mudes.
- No amagar accions destructives en icona sense text a mòbil.

## Verificació

Quan hi hagi app: recórrer registre → espai → reserva → anul·lació en viewport mòbil, no només captura estàtica. Vegeu protocol a [15-protocol-sessio.md](15-protocol-sessio.md).
