"""Correu de verificació. L’enllaç usa el domini públic i el token va al fragment."""

from __future__ import annotations

from app.adapters.public_origin import enllac_amb_idioma, origen_public
from app.adapters.smtp_transport import SmtpTransport, smtp_config_from_env
from app.i18n import translate
from app.ports.email_verification_mail import (
    EmailVerificationMessage,
    NoEmailVerificationMailer,
)


def text_verificacio(token: str, origin: str, locale: str = "ca") -> tuple[str, str]:
    url = enllac_amb_idioma(f"{origin}/verificar", locale, token)
    subject = translate(locale, "mail.verification.subject")
    body = translate(locale, "mail.verification.body", url=url)
    return subject, body


class SmtpEmailVerificationMailer:
    def __init__(self, *, transport: SmtpTransport, origin: str) -> None:
        self._transport = transport
        self._origin = origin

    def configured(self) -> bool:
        return True

    def send(self, message: EmailVerificationMessage) -> None:
        if not self._origin:
            raise RuntimeError("sense origen públic per a l’enllaç de verificació")
        subject, body = text_verificacio(message.token, self._origin, message.locale)
        self._transport.send(to_addr=message.to_email, subject=subject, body=body)


def build_email_verification_mailer() -> NoEmailVerificationMailer | SmtpEmailVerificationMailer:
    config = smtp_config_from_env()
    if config is None:
        return NoEmailVerificationMailer()
    return SmtpEmailVerificationMailer(transport=SmtpTransport(config), origin=origen_public())
