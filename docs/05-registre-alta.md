# Registre i alta

Skill: `registration-onboarding`. Aquesta és la part de producte més densa. v1 resol un sol camí feliç i deixa la resta com a backlog explícit.

## Objectiu v1

En un sol onboarding:

1. Alta de l’**entitat** (nom + tipologia lliure).
2. Alta del primer **responsable** (nom, email, contrasenya).
3. Entrada a l’app amb empty state guiat: encara no hi ha espais ni coordinadors.
4. La definició d’espais i la invitació de coordinadors **no bloquegen** el registre; es fan després (Fases 3 i 4).

No hi ha enum tancat de tipologies. Exemples: «club de futbol sala», «associació de veïns», «biblioteca», «grup de teatre».

## Flux feliç

```
Formulari unique
  → nom entitat, tipologia
  → nom responsable, email, contrasenya
  → RegisterEntity (atòmic, provisional)
  → correu amb enllaç de verificació
  → ConfirmEmailVerification activa el compte i l’entitat
  → inici de sessió com a responsable
  → pantalla d’inici: “Defineix el primer espai” + “Convida coordinadors” (secundari)
```

`RegisterEntity` crea en una transacció: entitat, usuari, membership `responsible`. El compte i l’entitat queden provisionals (`email_verified_at` i `activated_at` buits) fins que el responsable obre l’enllaç. Si falla un pas de l’alta, no queda entitat òrfena. La verificació és un cas d’ús a part i no obre sessió (ADR [0024](adr/0024-verificacio-correu-responsable.md)).

## Idioma de l’entitat

L’alta demana l’idioma de l’entitat (`ca`, `es`, `en`; per defecte l’idioma de la pantalla) i es desa a `entities.locale` (ADR [0028](adr/0028-internacionalitzacio-idioma-per-entitat.md)). La pantalla d’alta canvia d’idioma en triar-lo. Una invitació s’obre en l’idioma de l’entitat que convida. El responsable el pot canviar després a **Tria l’idioma**; els coordinadors no.

## Validacions

- Email únic a la plataforma (v1: un compte = una persona).
- Nom d’entitat obligatori; unicitat global del nom **no** és invariant (dues AAVV poden dir-se igual a barris diferents). Opcional: avís suau, no bloqueig.
- Contrasenya amb política mínima (longitud): de 8 caràcters a 72 bytes, el límit de bcrypt. La mateixa regla a l’alta, a la invitació i a la recuperació (ADR [0019](adr/0019-recuperacio-sense-sessio.md)). Hash al servidor.
- Tipologia opcional però recomanada (empty state millor amb context).

## Empty state post-registre

El responsable no “entra buit” sense guia:

1. CTA principal: crear el primer espai.
2. CTA secundari: convidar coordinadors (pot esperar).
3. Text curt: els espais són vostres; el nom el decideix l’entitat.

## Invitació de coordinadors (després de l’alta)

- El responsable convida per email. Si hi ha SMTP (`ESPAIS_SMTP_HOST`), l’enllaç s’envia per correu. Si no n’hi ha, o l’enviament falla, la invitació es conserva i el responsable veu l’enllaç per copiar-lo, amb el resultat explicat. Caduca al cap de 14 dies.
- El coordinador accepta, crea compte si no en té, i obté membership `coordinator`.
- v1: un email, una entitat. Si l’email ja existeix a una altra entitat, error clar (backlog: multi-entitat).

## Casuístiques v1 (cal test)

| Cas | Comportament |
|---|---|
| Email ja registrat | No es crea un segon compte. La resposta no diu que el correu existeix: cal revisar les dades o iniciar sessió. La recuperació no s’ofereix aquí (ADR [0016](adr/0016-registre-no-confirma-email.md)); l’enllaç és a «Inicia sessió» (ADR [0018](adr/0018-recuperacio-de-compte.md)). |
| Correu sense verificar | El compte i l’entitat existeixen, però no s’hi pot entrar. L’enllaç és d’un sol ús, dura 24 hores i es pot tornar a demanar (ADR [0024](adr/0024-verificacio-correu-responsable.md)). |
| Doble submit del formulari | Idempotència: no dues entitats |
| Registre a mitges (crash) | Transacció: zero o tot a l’alta. Si el correu no surt, el compte provisional es conserva i es pot reenviar l’enllaç. |
| Responsable sense espais | App usable un cop verificat el correu; empty state; no pot haver-hi reserves |

## Backlog (documentat, no v1)

- Transferència de responsable (el actual cedeix el rol).
- Diversos responsables.
- Unió / fusió d’entitats.
- Coordinador o responsable en més d’una entitat.
- Alta d’entitat per un operador de plataforma.
- Verificació d’email del coordinador per un flux propi. El coordinador queda verificat en acceptar la invitació, perquè el correu ja ha arribat a la seva bústia.

## Anti-patrons

- Un assistent de 12 passos abans d’entrar.
- Forçar N espais al registre.
- Catàleg predefinit «Sala d’actes / Pista / Aula» com a identitat de l’espai (com a plantilla opcional de UI sí, com a model de dades no).
- God use case que barreja registre, espais i primera reserva.
