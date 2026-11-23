"""El responsable fixa l’idioma de l’entitat (ADR 0028). Llista tancada: ca, es, en."""

from __future__ import annotations

from dataclasses import dataclass, replace
from uuid import UUID

from app.domain.authorization import Accio, exigir_rol
from app.domain.errors import InvalidLocaleError, SessionNotFoundError
from app.domain.identity import MembershipRole
from app.domain.locale import is_supported_locale
from app.ports.identity import IdentityUnitOfWork


@dataclass(frozen=True)
class UpdateEntityLocaleCommand:
    entity_id: UUID
    actor_role: MembershipRole
    locale: str


@dataclass(frozen=True)
class UpdateEntityLocaleResult:
    locale: str


class UpdateEntityLocale:
    def __init__(self, uow: IdentityUnitOfWork) -> None:
        self._uow = uow

    def execute(self, command: UpdateEntityLocaleCommand) -> UpdateEntityLocaleResult:
        exigir_rol(command.actor_role, Accio.CANVIAR_IDIOMA)

        locale = command.locale.strip()
        if not is_supported_locale(locale):
            raise InvalidLocaleError("aquest idioma no és vàlid")

        entity = self._uow.entities.get_by_id(command.entity_id)
        if entity is None:
            raise SessionNotFoundError()

        try:
            self._uow.entities.save(replace(entity, locale=locale))
            self._uow.commit()
        except Exception:
            self._uow.rollback()
            raise
        return UpdateEntityLocaleResult(locale=locale)
