# Espais

Espais és una aplicació web per a entitats que comparteixen sales, pistes o aules: un club, un grup de teatre, una biblioteca, una associació de veïns. Serveix per saber qui té l’espai, a quina hora, i quantes persones hi ha previstes.

Cada entitat defineix els seus espais (nom, aforament, equipament, dies i hores). No hi ha un catàleg comú: dues entitats poden tenir una «Sala 1» i són espais diferents.

L’ús és intern i gratuït. No hi ha preu per reserva ni pagament. Un acte pot ser obert al públic; qui reserva, a la versió actual, és una persona amb rol dins l’entitat.

## A qui va

- Al responsable de l’entitat, que dona d’alta l’entitat, defineix els espais i necessita una visió de conjunt.
- Al coordinador, que reserva des del mòbil o l’ordinador i ha de rebre un avís si el responsable mou o anul·la la reserva.

No hi ha compte per al públic assistent. No hi ha reserva en autoservei per a qui no té rol.

## Què es pot fer

- Donar d’alta una entitat i verificar el correu del responsable abans d’entrar.
- Entrar amb contrasenya i un codi que arriba només a la finestra on s’ha iniciat el procés.
- Definir espais amb aforament, equipament i finestres de disponibilitat. El nom és únic dins l’entitat.
- Reservar sense solapaments. Si la franja està ocupada, la reserva no es desa.
- Indicar, si es vol, les persones previstes. Si passen de l’aforament, l’app avisa i es pot desar igualment. No és un recompte d’assistència real.
- Reprogramar o anul·lar. Si ho fa el responsable, el coordinador rep un avís a l’app, per correu i, si ho ha activat, una notificació del navegador.
- Veure l’ocupació i les reserves del període (Estadístiques), només el responsable.
- Convidar coordinadors, triar la paleta de l’entitat i triar l’idioma de l’entitat.
- Instal·lar-la com a aplicació (PWA).

## Responsable i coordinador

| | Responsable | Coordinador |
|---|---|---|
| Espais | Els crea i els edita | Els consulta |
| Reserves | Les veu totes. No les crea. Les pot moure o anul·lar | Crea les seves i les pot moure o anul·lar mentre el responsable no les hagi tocat |
| Persones previstes | Les pot indicar a qualsevol reserva | Les pot indicar a la seva |
| Avisos | Veu si el coordinador els ha llegit | Els rep i els llegeix |
| Estadístiques | Sí | No |
| Coordinadors, colors, idioma | Sí | No |

El rol no es tria en entrar. Surt de l’alta (el primer compte és el responsable) o de la invitació (coordinador). El detall i la matriu completa són a [docs/04-rols-permisos.md](docs/04-rols-permisos.md).

## Idiomes i aparença

L’idioma és de l’entitat, no de cada persona: català (per defecte), castellà o anglès. El responsable el canvia a «Tria l’idioma». Els noms d’espai, l’equipament i els noms de les persones es mostren tal com s’han escrit.

L’aparença té quatre paletes (Mar i cel, Camps, Cítrics, Vinyes), cadascuna en mode clar i fosc. La paleta la tria el responsable. El mode clar o fosc el tria cada persona al navegador.

## Captures

Pantalles de l’app actual (entitat de demostració, sense dades personals). Les mateixes imatges serveixen la [landing](frontend/src/views/LandingPage.vue) des de `frontend/public/landing/`.

| Pantalla | Descripció |
|---|---|
| [Espais del responsable](docs/imatges/espais.png) | Llista d’espais amb aforament, equipament i accés al calendari. |
| [Calendari del coordinador](docs/imatges/calendari.png) | Vista setmanal amb una reserva pròpia dins l’horari de l’espai. |
| [Avisos del coordinador](docs/imatges/avisos.png) | Safata amb un avís de reserva reprogramada pel responsable. |
| [Estadístiques del responsable](docs/imatges/analisi.png) | Ocupació, reserves per espai i llista del període (sense assistència real). |

## Tecnologies

- Interfície: Vue 3, TypeScript, Vite, Tailwind CSS, DaisyUI, PWA. El calendari és Schedule-X 4.8.0 amb un pedaç local ([ADR 0013](docs/adr/0013-pedac-schedule-x-limits-minuts.md)).
- API: Python 3.12, FastAPI, SQLAlchemy 2, Alembic. Entorn local amb micromamba, mai un `.venv`.
- Dades: SQLite, un fitxer per desplegament.
- Servidor: Docker Compose. Caddy serveix la interfície i fa de proxy de l’API. El correu de desenvolupament el rep Mailpit.

## Executar el projecte

Cal Docker Engine amb Compose v2 per al camí complet, o bé micromamba i Node 22 per treballar sense contenidors.

La branca de desplegament és `feat/docker-caddy-sqlite`. `main` no el conté: va desenes de commits enrere. Clona i canvia a aquesta branca abans d’instal·lar per reproduir el que corre al servidor. El desenvolupament actiu pot anar en altres branques; fusionar a `main` queda pendent de la Beta.

### Amb Docker

És el mateix esquema que el servidor. El detall, les variables i les còpies de la base són a [docs/17-desplegament-docker.md](docs/17-desplegament-docker.md).

```bash
cp .env.example .env
# ESPAIS_DOMAIN=http://localhost
# ESPAIS_SECRET= un valor llarg generat, no CHANGE_ME
docker compose up -d --build
```

Obre `http://localhost`. El correu de verificació, invitació i avisos el veus a Mailpit, a `http://127.0.0.1:8025`, mentre `ESPAIS_SMTP_HOST` sigui `mailpit`. Sense un SMTP real, el compte del responsable no es pot verificar.

### Sense Docker

L’entorn micromamba es diu `espais`. Si ja existeix, s’usa. Es crea a partir d’[environment.yml](environment.yml) només si no hi és.

```bash
# API, a l’arrel del repo
micromamba run -n espais uvicorn app.main:app --app-dir backend --reload

# Interfície
cd frontend && npm install && npm run dev
```

L’API respon a `GET /salut`. La interfície de desenvolupament és a `http://127.0.0.1:5173`.

No facis `source .env` per als tests: `DATABASE_URL` del `.env` és la ruta de dins del contenidor.

## Proves

```bash
micromamba run -n espais pytest
cd frontend && npm test
cd frontend && npm run build
```

`npm run build` inclou la comprovació de tipus. La CI executa pytest i els tests del frontend, i el build de la interfície; convé llançar el build abans de pujar canvis d’interfície.

Hi ha scripts manuals a `tools/` (registre, permisos, calendari) contra una pila Docker a part. No formen part de la CI. Com es llencen: [docs/13-testing.md](docs/13-testing.md).

## Documentació

Mapa: [docs/INDEX.md](docs/INDEX.md).

| Si vols… | Llegeix |
|---|---|
| El producte i què queda fora | [docs/01-visio-producte.md](docs/01-visio-producte.md) |
| Els termes (entitat, espai, reserva, persones previstes) | [docs/02-glossari.md](docs/02-glossari.md) |
| Qui pot fer què | [docs/04-rols-permisos.md](docs/04-rols-permisos.md) |
| Com està fet | [docs/10-arquitectura.md](docs/10-arquitectura.md) |
| Desplegar | [docs/17-desplegament-docker.md](docs/17-desplegament-docker.md) |
| Per què una decisió és així | [docs/adr/](docs/adr/) |

Per treballar amb un agent dins aquest repositori: [AGENTS.md](AGENTS.md). No cal llegir-lo per usar o executar l’app.

## Estat

La versió 1 (fases 0 a 8 del pla) està tancada. El desplegament viu a la branca `feat/docker-caddy-sqlite` i no s’ha fusionat a `main`.