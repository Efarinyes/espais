"""Fàbrica de dependències HTTP. Sense regles de negoci."""

from __future__ import annotations

import logging
from collections.abc import Callable, Iterator
from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import sessionmaker

from app.adapters.attendance import CountAttendance
from app.adapters.email_verification_mail import build_email_verification_mailer
from app.adapters.invitation_mail import build_invitation_mailer
from app.adapters.notifier import LoggingNotifier, SmtpNotifier, build_notifier
from app.adapters.notifier_channels import PushNotifier, build_channel_notifier
from app.adapters.password_reset_mail import build_password_reset_mailer
from app.adapters.security import BcryptPasswordHasher
from app.adapters.sqlalchemy.identity import SqlAlchemyIdentityUnitOfWork
from app.adapters.sqlalchemy.push import SqlAlchemyPushUnitOfWork
from app.adapters.sqlalchemy.reservations import SqlAlchemyReservationUnitOfWork
from app.adapters.sqlalchemy.revocation import SqlAlchemyRevocationUnitOfWork
from app.adapters.sqlalchemy.schema import bootstrap_session_factory
from app.adapters.sqlalchemy.spaces import SqlAlchemySpaceUnitOfWork
from app.adapters.system import (
    SecretsInvitationTokenGenerator,
    SixDigitLoginCode,
    SystemClock,
    UuidIdGenerator,
)
from app.adapters.tokens import HmacTokenIssuer, session_secret
from app.adapters.webpush import (
    PywebpushGateway,
    VapidConfig,
    push_host_suffixes_from_env,
)
from app.api.problems import problem
from app.domain.errors import EmailNotVerifiedError, SessionNotFoundError
from app.ports.identity import TokenIssuer
from app.ports.notifications import Notifier
from app.usecases.accept_invitation import AcceptInvitation
from app.usecases.archive_notification import ArchiveNotification
from app.usecases.authenticate_user import AuthenticateUser
from app.usecases.begin_login_verification import BeginLoginVerification
from app.usecases.cancel_own_reservation import CancelOwnReservation
from app.usecases.cancel_reservation_by_responsible import (
    CancelReservationByResponsible,
)
from app.usecases.confirm_email_verification import ConfirmEmailVerification
from app.usecases.confirm_login_verification import ConfirmLoginVerification
from app.usecases.confirm_password_reset import ConfirmPasswordReset
from app.usecases.create_reservation import CreateReservation
from app.usecases.create_space import CreateSpace
from app.usecases.get_invitation import GetInvitation
from app.usecases.get_space import GetSpace
from app.usecases.get_usage_summary import GetUsageSummary
from app.usecases.invite_coordinator import InviteCoordinator
from app.usecases.issue_email_verification import IssueEmailVerification
from app.usecases.list_entity_coordinators import ListEntityCoordinators
from app.usecases.list_notifications import ListNotifications
from app.usecases.list_reservations import ListReservations
from app.usecases.list_sent_notifications import ListSentNotifications
from app.usecases.list_spaces import ListSpaces
from app.usecases.mark_notification_read import MarkNotificationRead
from app.usecases.record_attendance import RecordAttendance
from app.usecases.register_entity import RegisterEntity
from app.usecases.register_push_subscription import RegisterPushSubscription
from app.usecases.request_email_verification import (
    RequestEmailVerification,
    RequestEmailVerificationCommand,
    run_request,
)
from app.usecases.request_password_reset import (
    RequestPasswordReset,
    RequestPasswordResetCommand,
)
from app.usecases.reschedule_reservation import RescheduleReservation
from app.usecases.resolve_session import ResolveSession, SessionView
from app.usecases.unregister_push_subscription import UnregisterPushSubscription
from app.usecases.update_entity_locale import UpdateEntityLocale
from app.usecases.update_entity_palette import UpdateEntityPalette
from app.usecases.update_space import UpdateSpace

logger = logging.getLogger(__name__)

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass
class IdentityHttp:
    register: RegisterEntity
    authenticate: AuthenticateUser
    resolve: ResolveSession
    tokens: TokenIssuer
    invite: InviteCoordinator
    preview: GetInvitation
    accept: AcceptInvitation
    update_palette: UpdateEntityPalette
    update_locale: UpdateEntityLocale
    list_coordinators: ListEntityCoordinators
    confirm_reset: ConfirmPasswordReset
    issue_verification: IssueEmailVerification
    confirm_verification: ConfirmEmailVerification
    begin_login: BeginLoginVerification
    confirm_login: ConfirmLoginVerification


def get_session_factory(request: Request) -> sessionmaker:
    factory = getattr(request.app.state, "session_factory", None)
    if factory is None:
        factory = bootstrap_session_factory()
        request.app.state.session_factory = factory
    return factory


def get_token_issuer(request: Request) -> TokenIssuer:
    issuer = getattr(request.app.state, "token_issuer", None)
    if issuer is None:
        issuer = HmacTokenIssuer(session_secret(), SystemClock())
        request.app.state.token_issuer = issuer
    return issuer


@dataclass
class SpacesHttp:
    create: CreateSpace
    list: ListSpaces
    get: GetSpace
    update: UpdateSpace


@dataclass
class ReservationsHttp:
    create: CreateReservation
    list: ListReservations
    record: RecordAttendance
    cancel: CancelReservationByResponsible
    cancel_own: CancelOwnReservation
    reschedule: RescheduleReservation


@dataclass
class AnalysisHttp:
    summary: GetUsageSummary


@dataclass
class NotificationsHttp:
    list: ListNotifications
    mark_read: MarkNotificationRead
    archive: ArchiveNotification
    sent: ListSentNotifications


@dataclass
class PushHttp:
    register: RegisterPushSubscription
    unregister: UnregisterPushSubscription
    config: VapidConfig | None


def get_identity_http(request: Request) -> Iterator[IdentityHttp]:
    uow = SqlAlchemyIdentityUnitOfWork(get_session_factory(request))
    hasher = BcryptPasswordHasher()
    clock = getattr(request.app.state, "clock", None) or SystemClock()
    ids = UuidIdGenerator()
    codes = getattr(request.app.state, "login_codes", None) or SixDigitLoginCode()
    verification_mailer = (
        getattr(request.app.state, "email_verification_mailer", None)
        or build_email_verification_mailer()
    )
    try:
        yield IdentityHttp(
            register=RegisterEntity(uow, clock, ids, hasher),
            authenticate=AuthenticateUser(uow, hasher),
            resolve=ResolveSession(uow),
            tokens=get_token_issuer(request),
            invite=InviteCoordinator(
                uow, clock, ids, SecretsInvitationTokenGenerator(), build_invitation_mailer()
            ),
            preview=GetInvitation(uow, clock),
            accept=AcceptInvitation(uow, clock, ids, hasher),
            update_palette=UpdateEntityPalette(uow),
            update_locale=UpdateEntityLocale(uow),
            list_coordinators=ListEntityCoordinators(uow),
            confirm_reset=ConfirmPasswordReset(uow, clock, hasher),
            issue_verification=IssueEmailVerification(
                uow,
                clock,
                ids,
                SecretsInvitationTokenGenerator(),
                verification_mailer,
            ),
            confirm_verification=ConfirmEmailVerification(uow, clock),
            begin_login=BeginLoginVerification(
                uow,
                hasher,
                clock,
                ids,
                codes,
                request.app.state.login_challenges,
                request.app.state.login_hub,
            ),
            confirm_login=ConfirmLoginVerification(
                uow,
                clock,
                request.app.state.login_challenges,
                request.app.state.login_hub,
            ),
        )
    finally:
        uow.close()


def get_password_reset_request(request: Request) -> Callable[[RequestPasswordResetCommand], None]:
    factory = get_session_factory(request)
    mailer = getattr(request.app.state, "password_reset_mailer", None) or build_password_reset_mailer()

    def run(command: RequestPasswordResetCommand) -> None:
        uow = SqlAlchemyIdentityUnitOfWork(factory)
        try:
            RequestPasswordReset(
                uow, SystemClock(), UuidIdGenerator(), SecretsInvitationTokenGenerator(), mailer
            ).execute(command)
        except Exception as exc:  # noqa: BLE001
            logger.error("no s’ha pogut processar la demanda de recuperació (%s)", type(exc).__name__)
        finally:
            uow.close()

    return run


def get_email_verification_request(
    request: Request,
) -> Callable[[RequestEmailVerificationCommand], None]:
    factory = get_session_factory(request)
    mailer = (
        getattr(request.app.state, "email_verification_mailer", None)
        or build_email_verification_mailer()
    )

    def run(command: RequestEmailVerificationCommand) -> None:
        uow = SqlAlchemyIdentityUnitOfWork(factory)
        try:
            run_request(
                RequestEmailVerification(
                    uow,
                    SystemClock(),
                    UuidIdGenerator(),
                    SecretsInvitationTokenGenerator(),
                    mailer,
                ),
                command,
            )
        finally:
            uow.close()

    return run


def require_session(
    request: Request,
    creds: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> Iterator[SessionView]:
    if creds is None or creds.scheme.lower() != "bearer":
        raise problem(401, "session.login_required")
    issuer = get_token_issuer(request)
    user_id = issuer.parse(creds.credentials)
    if user_id is None:
        raise problem(401, "session.invalid")

    revocation = SqlAlchemyRevocationUnitOfWork(get_session_factory(request))
    try:
        if revocation.revoked_tokens.contains(issuer.fingerprint(creds.credentials)):
            raise problem(401, "session.invalid")
    finally:
        revocation.close()

    uow = SqlAlchemyIdentityUnitOfWork(get_session_factory(request))
    try:
        try:
            view = ResolveSession(uow).execute(user_id)
        except (SessionNotFoundError, EmailNotVerifiedError):
            raise problem(401, "session.invalid") from None
        token_version = issuer.session_version(creds.credentials)
        if token_version is None or token_version != view.session_version:
            raise problem(401, "session.invalid")
        request.state.locale = view.locale
        yield view
    finally:
        uow.close()


def get_spaces_http(request: Request) -> Iterator[SpacesHttp]:
    uow = SqlAlchemySpaceUnitOfWork(get_session_factory(request))
    try:
        yield SpacesHttp(
            create=CreateSpace(uow, SystemClock(), UuidIdGenerator()),
            list=ListSpaces(uow),
            get=GetSpace(uow),
            update=UpdateSpace(uow),
        )
    finally:
        uow.close()


def email_for_user(session_factory: sessionmaker, user_id: UUID) -> str | None:
    uow = SqlAlchemyIdentityUnitOfWork(session_factory)
    try:
        user = uow.users.get_by_id(user_id)
        return user.email if user is not None else None
    finally:
        uow.close()


def get_notifier(request: Request) -> Notifier:
    cached = getattr(request.app.state, "notifier", None)
    if cached is not None:
        return cached
    factory = get_session_factory(request)

    def lookup_email(user_id: UUID) -> str | None:
        return email_for_user(factory, user_id)

    email: LoggingNotifier | SmtpNotifier = build_notifier(lookup_email)
    push_config: VapidConfig | None = getattr(request.app.state, "push_config", None)
    push: PushNotifier | None = None
    if push_config is not None:
        gateway = getattr(request.app.state, "push_gateway", None) or PywebpushGateway(push_config)
        push = PushNotifier(factory, gateway)
    notifier = build_channel_notifier(
        email, push, getattr(request.app.state, "push_executor", None)
    )
    request.app.state.notifier = notifier
    return notifier


def get_reservations_http(request: Request) -> Iterator[ReservationsHttp]:
    uow = SqlAlchemyReservationUnitOfWork(get_session_factory(request))
    try:
        yield ReservationsHttp(
            create=CreateReservation(uow, SystemClock(), UuidIdGenerator()),
            list=ListReservations(uow),
            record=RecordAttendance(uow, CountAttendance(), SystemClock(), UuidIdGenerator()),
            cancel=CancelReservationByResponsible(
                uow, get_notifier(request), SystemClock(), UuidIdGenerator()
            ),
            cancel_own=CancelOwnReservation(uow),
            reschedule=RescheduleReservation(
                uow, get_notifier(request), SystemClock(), UuidIdGenerator()
            ),
        )
    finally:
        uow.close()


def get_analysis_http(request: Request) -> Iterator[AnalysisHttp]:
    uow = SqlAlchemyReservationUnitOfWork(get_session_factory(request))
    try:
        yield AnalysisHttp(summary=GetUsageSummary(uow))
    finally:
        uow.close()


def get_notifications_http(request: Request) -> Iterator[NotificationsHttp]:
    uow = SqlAlchemyReservationUnitOfWork(get_session_factory(request))
    try:
        yield NotificationsHttp(
            list=ListNotifications(uow),
            mark_read=MarkNotificationRead(uow, SystemClock()),
            archive=ArchiveNotification(uow, SystemClock()),
            sent=ListSentNotifications(uow),
        )
    finally:
        uow.close()


def get_push_http(request: Request) -> Iterator[PushHttp]:
    uow = SqlAlchemyPushUnitOfWork(get_session_factory(request))
    hosts = getattr(request.app.state, "push_hosts", None) or push_host_suffixes_from_env()
    try:
        yield PushHttp(
            register=RegisterPushSubscription(uow, SystemClock(), UuidIdGenerator(), hosts),
            unregister=UnregisterPushSubscription(uow),
            config=getattr(request.app.state, "push_config", None),
        )
    finally:
        uow.close()
