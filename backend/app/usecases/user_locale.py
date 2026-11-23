"""Idioma de l’entitat d’un usuari, per als correus que no tenen sessió (ADR 0028)."""

from __future__ import annotations

from uuid import UUID

from app.domain.locale import DEFAULT_LOCALE
from app.ports.identity import IdentityUnitOfWork


def locale_of_user(uow: IdentityUnitOfWork, user_id: UUID) -> str:
    """L’idioma de l’entitat de l’usuari; el català si no té membership."""
    membership = uow.memberships.get_by_user_id(user_id)
    if membership is None:
        return DEFAULT_LOCALE
    entity = uow.entities.get_by_id(membership.entity_id)
    return entity.locale if entity is not None else DEFAULT_LOCALE
