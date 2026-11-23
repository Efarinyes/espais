"""Paleta de l’entitat: la desa el responsable; tothom la llegeix via sessió."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.api.deps import IdentityHttp, get_identity_http, require_session
from app.api.problems import problem
from app.domain.errors import (
    ForbiddenError,
    InvalidLocaleError,
    InvalidPaletteError,
    SessionNotFoundError,
)
from app.usecases.list_entity_coordinators import (
    ListEntityCoordinatorsQuery,
)
from app.usecases.resolve_session import SessionView
from app.usecases.update_entity_locale import UpdateEntityLocaleCommand
from app.usecases.update_entity_palette import UpdateEntityPaletteCommand

router = APIRouter()


class UpdatePaletteRequest(BaseModel):
    palette: str


class PaletteResponse(BaseModel):
    palette: str


class UpdateLocaleRequest(BaseModel):
    locale: str


class LocaleResponse(BaseModel):
    locale: str


class CoordinatorResponse(BaseModel):
    id: UUID
    name: str


@router.get("/entitat/coordinadors", response_model=list[CoordinatorResponse])
def list_entity_coordinators(
    view: Annotated[SessionView, Depends(require_session)],
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> list[CoordinatorResponse]:
    try:
        items = identity.list_coordinators.execute(
            ListEntityCoordinatorsQuery(entity_id=view.entity_id, actor_role=view.role)
        )
    except ForbiddenError as exc:
        raise problem(403, exc) from None
    except SessionNotFoundError:
        raise problem(401, "session.invalid") from None
    return [CoordinatorResponse(id=item.id, name=item.name) for item in items]


@router.patch("/entitat/paleta", response_model=PaletteResponse)
def update_entity_palette(
    body: UpdatePaletteRequest,
    view: Annotated[SessionView, Depends(require_session)],
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> PaletteResponse:
    try:
        result = identity.update_palette.execute(
            UpdateEntityPaletteCommand(
                entity_id=view.entity_id,
                actor_role=view.role,
                palette=body.palette,
            )
        )
    except ForbiddenError as exc:
        raise problem(403, exc) from None
    except InvalidPaletteError as exc:
        raise problem(400, exc) from None
    except SessionNotFoundError:
        raise problem(401, "session.invalid") from None
    return PaletteResponse(palette=result.palette)


@router.patch("/entitat/idioma", response_model=LocaleResponse)
def update_entity_locale(
    body: UpdateLocaleRequest,
    view: Annotated[SessionView, Depends(require_session)],
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> LocaleResponse:
    try:
        result = identity.update_locale.execute(
            UpdateEntityLocaleCommand(
                entity_id=view.entity_id,
                actor_role=view.role,
                locale=body.locale,
            )
        )
    except ForbiddenError as exc:
        raise problem(403, exc) from None
    except InvalidLocaleError as exc:
        raise problem(400, exc) from None
    except SessionNotFoundError:
        raise problem(401, "session.invalid") from None
    return LocaleResponse(locale=result.locale)
