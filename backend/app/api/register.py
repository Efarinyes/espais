"""Alta d’entitat: crea el compte provisional i envia la verificació. No obre sessió."""

from collections.abc import Callable
from typing import Annotated, Literal

from fastapi import APIRouter, BackgroundTasks, Depends, Request
from pydantic import BaseModel, Field

from app.api.client_ip import client_ip
from app.api.deps import (
    IdentityHttp,
    get_email_verification_request,
    get_identity_http,
)
from app.api.locale import request_locale
from app.api.problems import problem
from app.domain.errors import (
    DuplicateEmailError,
    InvalidEmailVerificationError,
    InvalidRegistrationError,
)
from app.domain.locale import is_supported_locale
from app.i18n import translate
from app.usecases.confirm_email_verification import ConfirmEmailVerificationCommand
from app.usecases.issue_email_verification import IssueEmailVerificationCommand
from app.usecases.register_entity import RegisterEntityCommand
from app.usecases.request_email_verification import RequestEmailVerificationCommand

router = APIRouter()

class RegisterEntityRequest(BaseModel):
    entity_name: str
    typology: str | None = None
    responsible_name: str
    email: str
    password: str = Field(min_length=1)
    locale: str | None = None


class RegisterEntityResponse(BaseModel):
    detall: str
    lliurament: Literal["sent", "unavailable", "failed"]


class VerificationRequest(BaseModel):
    email: str = ""


class VerificationResponse(BaseModel):
    detall: str


class VerificationConfirmRequest(BaseModel):
    token: str = ""


@router.post("/registre", status_code=201, response_model=RegisterEntityResponse)
def register(
    body: RegisterEntityRequest,
    request: Request,
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> RegisterEntityResponse:
    # L’idioma de l’entitat és el que tria el formulari; sense valor, el de la petició.
    locale = body.locale if body.locale is not None else request_locale(request)
    message_locale = locale if is_supported_locale(locale) else request_locale(request)
    try:
        result = identity.register.execute(
            RegisterEntityCommand(
                entity_name=body.entity_name,
                typology=body.typology,
                responsible_name=body.responsible_name,
                email=body.email,
                password=body.password,
                locale=locale,
            )
        )
    except DuplicateEmailError:
        raise problem(400, "register.not_completed") from None
    except InvalidRegistrationError as exc:
        raise problem(400, exc) from None

    lliurament = identity.issue_verification.execute(
        IssueEmailVerificationCommand(user_id=result.user_id)
    )
    clau = "register.sent" if lliurament == "sent" else "register.no_mail"
    return RegisterEntityResponse(detall=translate(message_locale, clau), lliurament=lliurament)


@router.post("/registre/verificacio", response_model=VerificationResponse)
def request_verification(
    body: VerificationRequest,
    request: Request,
    background: BackgroundTasks,
    run: Annotated[
        Callable[[RequestEmailVerificationCommand], None],
        Depends(get_email_verification_request),
    ],
) -> VerificationResponse:
    background.add_task(
        run,
        RequestEmailVerificationCommand(email=body.email, ip=client_ip(request)),
    )
    return VerificationResponse(detall=translate(request_locale(request), "register.resend"))


@router.post("/registre/verificacio/confirmacio", response_model=VerificationResponse)
def confirm_verification(
    body: VerificationConfirmRequest,
    request: Request,
    identity: Annotated[IdentityHttp, Depends(get_identity_http)],
) -> VerificationResponse:
    try:
        identity.confirm_verification.execute(ConfirmEmailVerificationCommand(token=body.token))
    except InvalidEmailVerificationError:
        raise problem(410, "link.invalid") from None
    return VerificationResponse(detall=translate(request_locale(request), "register.verified"))
