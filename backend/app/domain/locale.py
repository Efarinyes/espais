"""Idiomes d’Espais (ADR 0028). L’idioma és una configuració de l’entitat. Sense I/O."""

from __future__ import annotations

DEFAULT_LOCALE = "ca"
SUPPORTED_LOCALES: tuple[str, ...] = ("ca", "es", "en")


def is_supported_locale(raw: object) -> bool:
    return isinstance(raw, str) and raw in SUPPORTED_LOCALES


def locale_or_default(raw: object) -> str:
    """El valor si és un idioma admès; si no, el català (idioma original)."""
    return raw if isinstance(raw, str) and raw in SUPPORTED_LOCALES else DEFAULT_LOCALE
