# ADR 0029 — Identitat i jerarquia visual de la proposta

- **Estat:** acceptat
- **Data:** 2026-12-30
- **Esmena:** la correspondència de superfícies i títols de l’ADR [0020](0020-paletes-aprovades.md), no els seus hex ni els identificadors de tema.

## Context

S’adopta la proposta `Espais_Proposta_Visual` del 30 de desembre de 2026 sobre la branca de desplegament a `72b5a15`, amb la petició expressa de canviar només la presentació i afegir icones als botons.

## Decisió

- El logotip en minúscules i el símbol de dues peces connectades són els SVG aportats. El text del logotip és vectorial. El nom accessible continua sent el mateix i l’enllaç conserva la destinació. El favicon i les icones de la PWA no es canvien.
- Es manté Montserrat local. Les superfícies de capçal, lateral, targetes i gràfics fan servir `raised`; els títols de contingut, `base-content`. `heading` continua sent el color dels enllaços i del focus. El peu conserva `neutral` / `neutral-content`.
- Les vores decoratives, l’ombra lleu i els fons suaus són derivacions dels tokens aprovats amb `color-mix`, no una altra paleta. Les vores dels camps i els focus conserven els tokens amb contrast verificat.
- La capa de revisió del ZIP es trasllada a classes explícites de component i estils compartits. No s’incorpora com una col·lecció de selectors dependents de la profunditat del DOM.
- Les icones d’acció són SVG locals en un component de presentació, amb `currentColor`, `aria-hidden="true"` i `focusable="false"`. Acompanyen el text existent; no substitueixen noms accessibles ni accions destructives per símbols. Les opcions numèriques de durada no necessiten icona.
- Es mantenen les quatre paletes, el mode personal clar/fosc, els tres idiomes, els punts de ruptura i els objectius tàctils de 44 px.

## Fora d’abast

No canvien rols, permisos, rutes, serveis, peticions, validacions, estat, càlculs, dades ni textos funcionals. Les dades de les captures són exemples, no dades noves del producte. No s’afegeix cap dependència d’icones ni cap font externa.

Els ajustos de Socket.IO i de la denylist de `/correu` ja existien a producció. Es preserven en un commit separat del redisseny perquè reconstruir la imatge no els perdi.

## Conseqüències

La marca i la jerarquia són coherents en escriptori, mòbil i mode fosc. Les icones hereten els colors de cada control. El canvi visual s’ha de verificar amb proves de components, build i recorreguts de navegador sobre una pila local aïllada; els dispositius físics continuen sent una comprovació manual.
