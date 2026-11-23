"""Origen públic dels enllaços. Mai un hostname intern de Docker."""

from __future__ import annotations

import os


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
