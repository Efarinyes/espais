"""Adaptadors de correu: log al dev; SMTP si hi ha configuració."""

from __future__ import annotations

import logging
from collections.abc import Callable
from uuid import UUID

from app.adapters.smtp_transport import SmtpConfig, SmtpTransport, smtp_config_from_env
from app.domain.notification import Notification, NotificationType
from app.domain.notification_text import descripcio_interval
from app.i18n import translate

logger = logging.getLogger("espais.notifier")


def text_correu(notification: Notification) -> tuple[str, str]:
    """Assumpte i cos del correu d’un avís, en l’idioma de l’entitat (ADR 0028)."""
    payload = notification.payload
    locale = payload.locale
    interval = descripcio_interval(payload.starts_at, payload.ends_at, locale)
    if notification.type == NotificationType.RESERVATION_RESCHEDULED:
        if payload.new_starts_at and payload.new_ends_at:
            nou = descripcio_interval(payload.new_starts_at, payload.new_ends_at, locale)
            interval = f"{interval} → {nou}"
        clau = "notice.mail.rescheduled"
    else:
        clau = "notice.mail.cancelled"
    subject = translate(locale, f"{clau}.subject", space=payload.space_name)
    body = translate(
        locale,
        f"{clau}.body",
        entity=payload.entity_name,
        space=payload.space_name,
        interval=interval,
        responsible=payload.responsible_name,
    )
    if payload.reason:
        body += translate(locale, "notice.mail.reason", reason=payload.reason)
    body += translate(locale, "notice.mail.open")
    return subject, body


class LoggingNotifier:
    def send(self, notification: Notification) -> None:
        payload = notification.payload
        logger.info(
            "avís %s per a user %s: %s %s–%s",
            notification.type,
            notification.user_id,
            payload.space_name,
            payload.starts_at,
            payload.ends_at,
        )


class SmtpNotifier:
    def __init__(
        self,
        *,
        host: str,
        port: int,
        from_addr: str,
        lookup_email: Callable[[UUID], str | None],
        starttls: bool = False,
        username: str = "",
        password: str = "",
    ) -> None:
        self._lookup_email = lookup_email
        self._transport = SmtpTransport(
            SmtpConfig(
                host=host,
                port=port,
                from_addr=from_addr,
                starttls=starttls,
                username=username,
                password=password,
            )
        )

    def send(self, notification: Notification) -> None:
        to_email = self._lookup_email(notification.user_id)
        if not to_email:
            raise RuntimeError("sense email del coordinador")
        subject, body = text_correu(notification)
        self._transport.send(to_addr=to_email, subject=subject, body=body)


def build_notifier(lookup_email: Callable[[UUID], str | None] | None = None) -> LoggingNotifier | SmtpNotifier:
    config = smtp_config_from_env()
    if config is None or lookup_email is None:
        return LoggingNotifier()
    return SmtpNotifier(
        host=config.host,
        port=config.port,
        from_addr=config.from_addr,
        lookup_email=lookup_email,
        starttls=config.starttls,
        username=config.username,
        password=config.password,
    )
