"""Errors de domini / casos d’ús.

Cada error pot portar un `code` estable (clau del catàleg de `app.i18n`). El missatge que
duu l’excepció queda en català, per als logs i els tests; l’API tradueix el `code` a
l’idioma de la petició (ADR 0028).
"""


class CodedError(Exception):
    """Error amb un codi de missatge opcional. El missatge original es conserva."""

    code: str = ""

    def __init__(self, *args: object, code: str | None = None) -> None:
        super().__init__(*args)
        if code is not None:
            self.code = code


class DuplicateEmailError(CodedError):
    """L’email ja té un compte (v1: un usuari, una entitat)."""


class InvalidRegistrationError(CodedError):
    """Dades d’alta invàlides (nom buit, contrasenya curta, email buit)."""


class InvalidCredentialsError(CodedError):
    """Email o contrasenya incorrectes. No distingeix quin camp ha fallat."""


class SessionNotFoundError(CodedError):
    """El token és vàlid però no hi ha membership (compte incoherent)."""


class InvalidPaletteError(CodedError):
    """La paleta no és una de les quatre tancades de l’entitat."""

    code = "palette.invalid"


class InvalidLocaleError(CodedError):
    """L’idioma no és un dels tres admesos (ca, es, en)."""

    code = "locale.invalid"


class InvalidSpaceError(CodedError):
    """Dades d’espai invàlides (nom, aforament o finestres)."""


class DuplicateSpaceNameError(CodedError):
    """El nom d’espai ja existeix dins la mateixa entitat."""

    code = "space.name_duplicate"


class SpaceNotFoundError(CodedError):
    """L’espai no existeix dins l’entitat de l’actor."""

    code = "space.not_found"


class ForbiddenError(CodedError):
    """L’actor no té permís per a aquesta acció."""


class InvitationNotFoundError(CodedError):
    """El token d’invitació no existeix."""

    code = "invitation.not_found"


class InvitationExpiredError(CodedError):
    """El token d’invitació ha caducat."""

    code = "invitation.expired"


class InvitationAcceptedError(CodedError):
    """El token d’invitació ja s’ha fet servir."""

    code = "invitation.accepted"


class InvalidPasswordResetError(CodedError):
    """L’enllaç de recuperació no existeix, ha caducat o ja s’ha fet servir."""

    code = "link.invalid"


class InvalidEmailVerificationError(CodedError):
    """L’enllaç de verificació no existeix, ha caducat o ja s’ha fet servir."""

    code = "link.invalid"


class EmailNotVerifiedError(CodedError):
    """El compte existeix, però el correu del responsable encara no s’ha verificat."""


class LoginConnectionError(CodedError):
    """El canal de verificació no existeix o la connexió ja no és viva."""


class LoginRateLimitedError(CodedError):
    """Massa codis demanats per aquest canal o aquesta adreça."""

    def __init__(self, scope: str) -> None:
        self.scope = scope
        super().__init__(scope)


class InvalidLoginCodeError(CodedError):
    """El codi no coincideix i encara queden intents."""


class LoginChallengeClosedError(CodedError):
    """El repte ha caducat, s’ha usat, s’ha tancat o no és d’aquesta connexió."""

    def __init__(self, reason: str) -> None:
        self.reason = reason
        super().__init__(reason)


class InvalidReservationError(CodedError):
    """Interval, disponibilitat o espai invàlids per a la reserva."""


class ReservationOverlapError(CodedError):
    """Ja hi ha una reserva confirmada que solapa aquest interval."""

    code = "reservation.overlap"


class ReservationNotFoundError(CodedError):
    """La reserva no existeix dins l’entitat de l’actor."""

    code = "reservation.not_found"


class InvalidAttendanceError(CodedError):
    """Compte d’assistència invàlid o reserva que no admet registre."""


class InvalidCancellationError(CodedError):
    """La reserva no es pot anul·lar (ja anul·lada o estat invàlid)."""


class NotificationNotFoundError(CodedError):
    """L’avís no existeix per a aquest usuari i entitat."""

    code = "notice.not_found"


class NotificationNotReadError(CodedError):
    """Només es poden arxivar avisos ja llegits."""

    code = "notice.not_read"


class InvalidPushSubscriptionError(CodedError):
    """La subscripció push no és vàlida o no apunta a un servei de push admès."""


class PushSubscriptionExpiredError(CodedError):
    """El servei de push diu que la subscripció ja no existeix (404 o 410)."""


class PushDeliveryError(CodedError):
    """El servei de push no ha acceptat el missatge. No porta l’endpoint ni el cos."""
