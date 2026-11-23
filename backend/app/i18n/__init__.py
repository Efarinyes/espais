"""Catàlegs de missatges del backend (ADR 0028).

El català és la referència; es i en s’han de poder llegir com a traducció seva. Un codi que no
existeix en un idioma cau al català. No fa I/O i no depèn de cap altra capa de l’app.
"""

from __future__ import annotations

from app.domain.locale import DEFAULT_LOCALE, SUPPORTED_LOCALES, locale_or_default
from app.i18n.ca import MISSATGES as _CA
from app.i18n.en import MISSATGES as _EN
from app.i18n.es import MISSATGES as _ES

CATALEGS: dict[str, dict[str, str]] = {"ca": _CA, "es": _ES, "en": _EN}

__all__ = [
    "CATALEGS",
    "DEFAULT_LOCALE",
    "SUPPORTED_LOCALES",
    "translate",
]


def translate(locale: str, code: str, **params: object) -> str:
    """El missatge `code` en l’idioma `locale`, amb els paràmetres substituïts."""
    catalog = CATALEGS[locale_or_default(locale)]
    template = catalog.get(code)
    if template is None:
        template = _CA[code]
    return template.format(**params) if params else template
