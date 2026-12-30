"""Origen públic dels enllaços. Mai un hostname intern de Docker."""

from __future__ import annotations

import os


# El Vite de desenvolupament i l’E2E a localhost no passen pel domini públic.
_ORIGENS_LOCALS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost",
    "http://127.0.0.1",
)


def origens_socket() -> list[str]:
    """Orígens que poden obrir el Socket.IO del login.

    Darrere del proxy el Host que veu uvicorn no és el del navegador, i
    Engine.IO rebutja l’Origin si no és en aquesta llista.
    """
    origins = list(_ORIGENS_LOCALS)
    public = origen_public()
    if public and public not in origins:
        origins.append(public)
    return origins


def origen_public() -> str:
    raw = os.environ.get("ESPAIS_DOMAIN", "").strip().rstrip("/")
    if not raw:
        return ""
    if "://" in raw:
        return raw
    return f"https://{raw}"


def enllac_amb_idioma(base: str, locale: str, token: str) -> str:
    """`base#token`, i `base?idioma=xx#token` si l’entitat no és en català (ADR 0028).

    El paràmetre només serveix perquè la pantalla pública s’obri en l’idioma del correu,
    també des d’un altre dispositiu. El token continua al fragment.
    """
    if locale == "ca":
        return f"{base}#{token}"
    return f"{base}?idioma={locale}#{token}"
