"""Idioma d’una petició HTTP (ADR 0028).

Amb sessió, l’idioma és el de l’entitat (`require_session` el deixa a `request.state`).
Sense sessió (alta, inici de sessió, recuperació…) el client envia l’idioma que mostra a la
capçalera `X-Espais-Idioma`. No es llegeix `Accept-Language`: l’idioma no el decideix el
navegador. Un valor desconegut o absent és el català.
"""

from __future__ import annotations

from fastapi import Request

from app.domain.locale import DEFAULT_LOCALE, locale_or_default

HEADER_LOCALE = "X-Espais-Idioma"


def request_locale(request: Request) -> str:
    fixed = getattr(request.state, "locale", None)
    if isinstance(fixed, str):
        return locale_or_default(fixed)
    header = request.headers.get(HEADER_LOCALE)
    return locale_or_default(header.strip().lower()) if header else DEFAULT_LOCALE
