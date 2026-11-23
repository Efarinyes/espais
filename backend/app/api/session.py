"""Sessió: login, lectura del principal i tancament d’un Bearer. L’entity_id ve de la membership."""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

from app.adapters.sqlalchemy.revocation import SqlAlchemyRevocationUnitOfWork
from app.api.client_ip import client_ip
from app.api.deps import (
    IdentityHttp,
    bearer_scheme,
    get_identity_http,
    get_session_factory,
    get_token_issuer,
    require_session,
)
from app.api.problems import problem
from app.domain.errors import (
    EmailNotVerifiedError,
    InvalidCredentialsError,
    InvalidLoginCodeError,
    LoginChallengeClosedError,
    LoginConnectionError,
    LoginRateLimitedError,
    SessionNotFoundError,
)
from app.domain.identity import MembershipRole
from app.usecases.begin_login_verification import BeginLoginVerificationCommand
from app.usecases.close_session import CloseSession
from app.usecases.confirm_login_verification import ConfirmLoginVerificationCommand
from app.usecases.resolve_session import SessionView

router = APIRouter()

_LIMITS = {"cooldown", "channel", "ip"}
_TANCATS = {"expired", "reused", "locked", "superseded", "disconnected", "channel"}


class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=1)
    channel: str = Field(default="", max_length=200)


class LoginChallengeResponse(BaseModel):
    challenge_id: UUID
    expires_at: datetime


class VerifyLoginRequest(BaseModel):
    challenge_id: UUID
    code: str = Field(min_length=1, max_length=32)
    channel: str = Field(min_length=1, max_length=200)


class SessionResponse(BaseModel):
    entity_id: UUID
    user_id: UUID
    role: MembershipRole
    entity_name: str
    user_name: str
    typology: str | None
    palette: str
    locale: str = "ca"
    token: str | None = None


def session_response(view: SessionView, token: str | None = None) -> SessionResponse:
    return SessionResponse(
        entity_id=view.entity_id,
        user_id=view.user_id,
        role=view.role,
        entity_name=view.entity_name,
        user_name=view.user_name,
        typology=view.typology,
        palette=view.palette,
        locale=view.locale,
        token=token,
    )


@router.post("/sessio", response_model=LoginChallengeResponse)
async def login(
    body: LoginRequest,
    request: Request,
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> LoginChallengeResponse:
    channel = body.channel.strip()
    try:
        started = identity.begin_login.execute(
            BeginLoginVerificationCommand(
                email=body.email,
                password=body.password,
                channel=channel,
                ip=client_ip(request),
            )
        )
    except InvalidCredentialsError:
        raise problem(401, "login.bad_credentials") from None
    except EmailNotVerifiedError:
        raise problem(403, "login.email_not_verified") from None
    except LoginRateLimitedError as exc:
        scope = exc.scope if exc.scope in _LIMITS else "ip"
        raise problem(429, f"login.limit.{scope}") from None
    except LoginConnectionError:
        raise problem(400, "login.connection") from None
    try:
        await request.app.state.login_hub.emit(channel)
    except LoginConnectionError:
        identity.begin_login.abandon(started.challenge_id, channel)
        raise problem(400, "login.connection") from None
    return LoginChallengeResponse(challenge_id=started.challenge_id, expires_at=started.expires_at)


@router.post("/sessio/verificacio", response_model=SessionResponse)
def verify_login(
    body: VerifyLoginRequest,
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> SessionResponse:
    try:
        view = identity.confirm_login.execute(
            ConfirmLoginVerificationCommand(
                challenge_id=body.challenge_id,
                code=body.code,
                channel=body.channel,
            )
        )
    except InvalidLoginCodeError:
        raise problem(400, "login.code_wrong") from None
    except LoginChallengeClosedError as exc:
        reason = exc.reason if exc.reason in _TANCATS else "reused"
        raise problem(410, f"login.closed.{reason}") from None
    except (SessionNotFoundError, EmailNotVerifiedError):
        raise problem(401, "session.invalid") from None
    return session_response(view, token=identity.tokens.issue(view.user_id, view.session_version))


@router.get("/sessio", response_model=SessionResponse)
def current_session(
    view: Annotated[SessionView, Depends(require_session)],
) -> SessionResponse:
    return session_response(view)


@router.post("/sessio/tancament", status_code=204)
def close_session(
    request: Request,
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    _view: Annotated[SessionView, Depends(require_session)],
) -> None:
    if creds is None or creds.scheme.lower() != "bearer":
        raise problem(401, "session.login_required")
    uow = SqlAlchemyRevocationUnitOfWork(get_session_factory(request))
    try:
        CloseSession(uow, get_token_issuer(request)).execute(creds.credentials)
    except SessionNotFoundError:
        raise problem(401, "session.invalid") from None
    finally:
        uow.close()
