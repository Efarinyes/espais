"""Correu, avisos i notificacions al dispositiu en l’idioma de l’entitat (ADR 0028)."""

from __future__ import annotations

from datetime import UTC, datetime
from uuid import UUID

from fastapi.testclient import TestClient

from app.adapters.email_verification_mail import text_verificacio
from app.adapters.invitation_mail import text_invitacio
from app.adapters.notifier import text_correu
from app.adapters.password_reset_mail import text_recuperacio
from app.adapters.public_origin import enllac_amb_idioma
from app.domain.notification import (
    Notification,
    NotificationPayload,
    NotificationType,
    payload_as_dict,
    payload_from_dict,
)
from app.domain.notification_text import descripcio_interval, missatge_push
from app.main import create_app
from app.ports.email_verification_mail import EmailVerificationMessage
from app.ports.invitation_mail import InvitationMessage
from app.ports.password_reset_mail import PasswordResetMessage
from tests.alta_http import alta_i_sessio

ORIGEN = "https://espais.example"


def _avis(tipus: NotificationType, locale: str, **extra: object) -> Notification:
    dades: dict[str, object] = {
        "entity_name": "AAVV Barri A",
        "space_name": "Sala 1",
        "starts_at": "2026-04-06T15:00:00+00:00",
        "ends_at": "2026-04-06T16:00:00+00:00",
        "responsible_name": "Anna",
        "locale": locale,
    }
    dades.update(extra)
    return Notification(
        id=UUID(int=1),
        entity_id=UUID(int=10),
        user_id=UUID(int=100),
        reservation_id=UUID(int=5),
        type=tipus,
        payload=NotificationPayload(**dades),  # type: ignore[arg-type]
        created_at=datetime(2026, 4, 6, 12, tzinfo=UTC),
    )


def test_l_interval_es_diu_en_cada_idioma_i_en_hora_de_madrid() -> None:
    inici, fi = "2026-04-06T15:00:00+00:00", "2026-04-06T16:00:00+00:00"
    assert descripcio_interval(inici, fi, "ca") == "dilluns 6 d’abril, 17:00–18:00"
    assert descripcio_interval(inici, fi, "es") == "lunes 6 de abril, 17:00–18:00"
    assert descripcio_interval(inici, fi, "en") == "Monday 6 April, 17:00–18:00"
    nov = ("2026-11-09T16:00:00+00:00", "2026-11-09T17:00:00+00:00")
    assert descripcio_interval(*nov, "ca") == "dilluns 9 de novembre, 17:00–18:00"


def test_el_correu_d_invitacio_va_en_l_idioma_de_l_entitat() -> None:
    base = {"to_email": "c@example.com", "entity_name": "AAVV", "token": "abc"}
    assunt_ca, cos_ca = text_invitacio(InvitationMessage(**base), ORIGEN)
    assunt_es, cos_es = text_invitacio(InvitationMessage(**base, locale="es"), ORIGEN)
    assunt_en, cos_en = text_invitacio(InvitationMessage(**base, locale="en"), ORIGEN)
    assert assunt_ca == "Invitació a AAVV"
    assert assunt_es == "Invitación a AAVV"
    assert assunt_en == "Invitation to AAVV"
    for cos, caducitat in ((cos_ca, "14 dies"), (cos_es, "14 días"), (cos_en, "14 days")):
        assert f"{ORIGEN}/invitar/abc" in cos
        assert caducitat in cos


def test_verificacio_i_recuperacio_porten_l_idioma_a_l_enllac_i_al_text() -> None:
    assunt, cos = text_verificacio("tok", ORIGEN, "es")
    assert assunt == "Verifica el correo de Espais"
    assert f"{ORIGEN}/verificar?idioma=es#tok" in cos
    assunt, cos = text_recuperacio("tok", ORIGEN, "en")
    assert assunt == "Recover your access to Espais"
    assert f"{ORIGEN}/recuperar?idioma=en#tok" in cos


def test_en_catala_l_enllac_no_porta_cap_parametre() -> None:
    _, cos = text_verificacio("tok", ORIGEN, "ca")
    assert f"{ORIGEN}/verificar#tok" in cos
    assert "idioma=" not in cos
    assert enllac_amb_idioma(f"{ORIGEN}/recuperar", "ca", "t") == f"{ORIGEN}/recuperar#t"


def test_el_token_continua_al_fragment_en_tots_els_idiomes() -> None:
    for locale in ("ca", "es", "en"):
        _, cos = text_recuperacio("tok", ORIGEN, locale)
        assert "#tok" in cos
        assert "?tok" not in cos
        assert "=tok" not in cos


def test_el_correu_d_un_avis_va_en_l_idioma_de_l_avis() -> None:
    assunt, cos = text_correu(_avis(NotificationType.RESERVATION_CANCELLED, "es", reason="Junta"))
    assert assunt == "Reserva anulada: Sala 1"
    assert "lunes 6 de abril, 17:00–18:00" in cos
    assert "Motivo: Junta." in cos
    assunt, cos = text_correu(
        _avis(
            NotificationType.RESERVATION_RESCHEDULED,
            "en",
            new_starts_at="2026-04-07T15:00:00+00:00",
            new_ends_at="2026-04-07T16:00:00+00:00",
        )
    )
    assert assunt == "Booking rescheduled: Sala 1"
    assert "Monday 6 April, 17:00–18:00 → Tuesday 7 April, 17:00–18:00" in cos
    assert cos.endswith("Open Espais to see the notice.")


def test_el_push_va_en_l_idioma_de_l_avis() -> None:
    missatge = missatge_push(
        _avis(
            NotificationType.RESERVATION_RESCHEDULED,
            "es",
            new_starts_at="2026-04-07T15:00:00+00:00",
            new_ends_at="2026-04-07T16:00:00+00:00",
            changes=("date", "start_time"),
        )
    )
    assert missatge.title == "Reserva modificada: Sala 1"
    assert missatge.body == (
        "Antes: lunes 6 de abril, 17:00–18:00. "
        "Ahora: martes 7 de abril, 17:00–18:00. "
        "Ha cambiado el día y la hora de inicio."
    )
    anul = missatge_push(_avis(NotificationType.RESERVATION_CANCELLED, "en"))
    assert anul.title == "Booking cancelled: Sala 1"
    assert anul.body == "Original time: Monday 6 April, 17:00–18:00. The booking has been cancelled."


def test_el_push_en_catala_no_ha_canviat() -> None:
    missatge = missatge_push(
        _avis(
            NotificationType.RESERVATION_RESCHEDULED,
            "ca",
            new_starts_at="2026-04-07T15:00:00+00:00",
            new_ends_at="2026-04-07T16:00:00+00:00",
            changes=("date", "start_time"),
        )
    )
    assert missatge.body == (
        "Abans: dilluns 6 d’abril, 17:00–18:00. "
        "Ara: dimarts 7 d’abril, 17:00–18:00. "
        "Ha canviat el dia i l’hora d’inici."
    )


def test_un_avis_antic_sense_idioma_al_payload_es_en_catala() -> None:
    antic = {
        "entity_name": "AAVV",
        "space_name": "Sala 1",
        "starts_at": "2026-04-06T15:00:00+00:00",
        "ends_at": "2026-04-06T16:00:00+00:00",
        "responsible_name": "Anna",
    }
    assert payload_from_dict(antic).locale == "ca"
    assert payload_from_dict({**antic, "locale": "xx"}).locale == "ca"
    assert payload_from_dict({**antic, "locale": "en"}).locale == "en"
    assert payload_as_dict(payload_from_dict({**antic, "locale": "es"}))["locale"] == "es"


class _Captura:
    def __init__(self) -> None:
        self.avisos: list[Notification] = []

    def send(self, notification: Notification) -> None:
        self.avisos.append(notification)


def _coordinador_i_reserva(client: TestClient, responsable: dict[str, object]) -> str:
    capcaleres = {"Authorization": f"Bearer {responsable['token']}"}
    espai = client.post(
        "/espais",
        headers=capcaleres,
        json={"name": "Sala 1", "capacity": 20},
    )
    assert espai.status_code == 201, espai.text
    convidat = client.post("/invitacions", headers=capcaleres, json={"email": "carla@example.com"})
    token = convidat.json()["accept_url"].rsplit("/", 1)[-1]
    acceptada = client.post(
        f"/invitacions/{token}/acceptar", json={"name": "Carla", "password": "secret123"}
    )
    capc_coord = {"Authorization": f"Bearer {acceptada.json()['token']}"}
    reserva = client.post(
        "/reserves",
        headers=capc_coord,
        json={
            "space_id": espai.json()["id"],
            "starts_at": "2030-04-02T15:00:00+00:00",
            "ends_at": "2030-04-02T16:00:00+00:00",
        },
    )
    assert reserva.status_code == 201, reserva.text
    return reserva.json()["id"]


def test_l_avis_de_l_anulacio_neix_amb_l_idioma_de_l_entitat(sqlite_session_factory) -> None:
    app = create_app(session_factory=sqlite_session_factory)
    captura = _Captura()
    app.state.notifier = captura
    client = TestClient(app)
    responsable = alta_i_sessio(client, locale="en")
    reserva_id = _coordinador_i_reserva(client, responsable)
    anulada = client.post(
        f"/reserves/{reserva_id}/anulacio",
        headers={"Authorization": f"Bearer {responsable['token']}"},
        json={"reason": "Maintenance"},
    )
    assert anulada.status_code == 200, anulada.text
    assert [avis.payload.locale for avis in captura.avisos] == ["en"]
    assunt, _ = text_correu(captura.avisos[0])
    assert assunt == "Booking cancelled: Sala 1"


# --- Correus sense sessió: l’idioma surt de l’entitat de l’usuari -----------------------------


class _CapturaVerificacio:
    def __init__(self) -> None:
        self.messages: list[EmailVerificationMessage] = []

    def configured(self) -> bool:
        return True

    def send(self, message: EmailVerificationMessage) -> None:
        self.messages.append(message)


class _CapturaRecuperacio:
    def __init__(self) -> None:
        self.messages: list[PasswordResetMessage] = []

    def configured(self) -> bool:
        return True

    def send(self, message: PasswordResetMessage) -> None:
        self.messages.append(message)


def test_el_correu_de_verificacio_va_en_l_idioma_triat_a_l_alta(sqlite_session_factory) -> None:
    app = create_app(session_factory=sqlite_session_factory)
    captura = _CapturaVerificacio()
    app.state.email_verification_mailer = captura
    client = TestClient(app)
    resposta = client.post(
        "/registre",
        json={
            "entity_name": "Club",
            "responsible_name": "Anna",
            "email": "anna@example.com",
            "password": "secret123",
            "locale": "es",
        },
    )
    assert resposta.status_code == 201
    assert [m.locale for m in captura.messages] == ["es"]


def test_un_compte_sense_idioma_explicit_rep_el_correu_en_catala(sqlite_session_factory) -> None:
    app = create_app(session_factory=sqlite_session_factory)
    captura = _CapturaVerificacio()
    app.state.email_verification_mailer = captura
    client = TestClient(app)
    client.post(
        "/registre",
        json={
            "entity_name": "Club",
            "responsible_name": "Anna",
            "email": "anna@example.com",
            "password": "secret123",
        },
    )
    assert [m.locale for m in captura.messages] == ["ca"]


def test_el_correu_de_recuperacio_va_en_l_idioma_de_l_entitat(sqlite_session_factory) -> None:
    app = create_app(session_factory=sqlite_session_factory)
    captura = _CapturaRecuperacio()
    app.state.password_reset_mailer = captura
    client = TestClient(app)
    alta_i_sessio(client, locale="en", email="anna@example.com")
    resposta = client.post("/recuperacio", json={"email": "anna@example.com"})
    assert resposta.status_code == 200
    assert [m.locale for m in captura.messages] == ["en"]


def test_la_invitacio_es_envia_en_l_idioma_de_l_entitat() -> None:
    from app.adapters.memory.identity import (
        FixedClock,
        InMemoryIdentityUnitOfWork,
        PlainPasswordHasher,
        SequentialIdGenerator,
    )
    from app.domain.identity import MembershipRole
    from app.usecases.invite_coordinator import (
        InviteCoordinator,
        InviteCoordinatorCommand,
    )
    from app.usecases.register_entity import RegisterEntity, RegisterEntityCommand

    class Captura:
        def __init__(self) -> None:
            self.messages: list[object] = []

        def configured(self) -> bool:
            return True

        def send(self, message: InvitationMessage) -> None:
            self.messages.append(message)

    class Token:
        def new(self) -> str:
            return "tok"

    uow = InMemoryIdentityUnitOfWork()
    ids = SequentialIdGenerator()
    RegisterEntity(uow, FixedClock(), ids, PlainPasswordHasher()).execute(
        RegisterEntityCommand(
            entity_name="Club",
            typology=None,
            responsible_name="Anna",
            email="anna@example.com",
            password="secret123",
            locale="es",
        )
    )
    entity_id = uow.memberships.list_all()[0].entity_id
    captura = Captura()
    InviteCoordinator(uow, FixedClock(), ids, Token(), captura).execute(
        InviteCoordinatorCommand(
            entity_id=entity_id, actor_role=MembershipRole.RESPONSIBLE, email="c@example.com"
        )
    )
    assert [m.locale for m in captura.messages] == ["es"]  # type: ignore[attr-defined]
