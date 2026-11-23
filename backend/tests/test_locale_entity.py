"""L’idioma és una configuració de l’entitat: alta, sessió, canvi i missatges (ADR 0028)."""

from __future__ import annotations

from uuid import UUID

from fastapi.testclient import TestClient

from app.adapters.memory.identity import (
    FixedClock,
    InMemoryIdentityUnitOfWork,
    PlainPasswordHasher,
    SequentialIdGenerator,
)
from app.domain.errors import (
    ForbiddenError,
    InvalidLocaleError,
    InvalidRegistrationError,
)
from app.domain.identity import MembershipRole
from app.main import create_app
from app.usecases.register_entity import RegisterEntity, RegisterEntityCommand
from app.usecases.update_entity_locale import (
    UpdateEntityLocale,
    UpdateEntityLocaleCommand,
)
from tests.alta_http import alta_i_sessio


def _register(uow: InMemoryIdentityUnitOfWork, **overrides: object):
    data: dict[str, object] = {
        "entity_name": "AAVV Barri A",
        "typology": None,
        "responsible_name": "Anna",
        "email": "anna@example.com",
        "password": "secret123",
    }
    data.update(overrides)
    return RegisterEntity(
        uow, FixedClock(), SequentialIdGenerator(), PlainPasswordHasher()
    ).execute(RegisterEntityCommand(**data))  # type: ignore[arg-type]


def test_una_entitat_nova_sense_idioma_es_en_catala() -> None:
    uow = InMemoryIdentityUnitOfWork()
    result = _register(uow)
    assert uow.entities.get_by_id(result.entity_id).locale == "ca"


def test_l_alta_desa_l_idioma_triat() -> None:
    uow = InMemoryIdentityUnitOfWork()
    result = _register(uow, locale="es")
    assert uow.entities.get_by_id(result.entity_id).locale == "es"


def test_l_alta_rebutja_un_idioma_que_no_es_admet() -> None:
    uow = InMemoryIdentityUnitOfWork()
    try:
        _register(uow, locale="fr")
    except InvalidRegistrationError as exc:
        assert exc.code == "registration.locale_invalid"
    else:
        raise AssertionError("havia de rebutjar l’idioma")


def test_el_responsable_canvia_l_idioma_i_el_coordinador_no() -> None:
    uow = InMemoryIdentityUnitOfWork()
    result = _register(uow)
    canviat = UpdateEntityLocale(uow).execute(
        UpdateEntityLocaleCommand(
            entity_id=result.entity_id, actor_role=MembershipRole.RESPONSIBLE, locale="en"
        )
    )
    assert canviat.locale == "en"
    assert uow.entities.get_by_id(result.entity_id).locale == "en"
    try:
        UpdateEntityLocale(uow).execute(
            UpdateEntityLocaleCommand(
                entity_id=result.entity_id, actor_role=MembershipRole.COORDINATOR, locale="es"
            )
        )
    except ForbiddenError as exc:
        assert exc.code == "forbidden.canviar_idioma"
    else:
        raise AssertionError("el coordinador no pot canviar l’idioma")
    assert uow.entities.get_by_id(result.entity_id).locale == "en"


def test_un_idioma_invalid_no_canvia_res() -> None:
    uow = InMemoryIdentityUnitOfWork()
    result = _register(uow, locale="es")
    try:
        UpdateEntityLocale(uow).execute(
            UpdateEntityLocaleCommand(
                entity_id=result.entity_id, actor_role=MembershipRole.RESPONSIBLE, locale="de"
            )
        )
    except InvalidLocaleError:
        pass
    else:
        raise AssertionError("havia de rebutjar l’idioma")
    assert uow.entities.get_by_id(result.entity_id).locale == "es"


def _client(sqlite_session_factory) -> TestClient:
    return TestClient(create_app(session_factory=sqlite_session_factory))


def test_la_sessio_porta_l_idioma_de_l_entitat(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client, locale="es")
    assert creada["locale"] == "es"
    sessio = client.get("/sessio", headers={"Authorization": f"Bearer {creada['token']}"})
    assert sessio.json()["locale"] == "es"


def test_una_entitat_sense_idioma_a_l_alta_continua_en_catala(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client)
    assert creada["locale"] == "ca"


def test_patch_idioma_canvia_la_sessio_i_els_errors_van_en_aquell_idioma(
    sqlite_session_factory,
) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client)
    capcaleres = {"Authorization": f"Bearer {creada['token']}"}
    canviat = client.patch("/entitat/idioma", headers=capcaleres, json={"locale": "en"})
    assert canviat.status_code == 200
    assert canviat.json() == {"locale": "en"}
    assert client.get("/sessio", headers=capcaleres).json()["locale"] == "en"
    # Amb sessió, l’idioma de l’error és el de l’entitat, sense mirar cap capçalera.
    inexistent = client.get(f"/espais/{UUID(int=99)}", headers=capcaleres)
    assert inexistent.status_code == 404
    assert inexistent.json()["detail"] == "this space does not exist in the organisation"
    assert inexistent.json()["code"] == "space.not_found"


def test_patch_idioma_invalid_torna_400_i_no_el_canvia(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client, locale="es")
    capcaleres = {"Authorization": f"Bearer {creada['token']}"}
    resposta = client.patch("/entitat/idioma", headers=capcaleres, json={"locale": "fr"})
    assert resposta.status_code == 400
    assert resposta.json()["detail"] == "este idioma no es válido"
    assert client.get("/sessio", headers=capcaleres).json()["locale"] == "es"


def test_el_coordinador_no_pot_canviar_l_idioma(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client, locale="es")
    capcaleres = {"Authorization": f"Bearer {creada['token']}"}
    convidat = client.post("/invitacions", headers=capcaleres, json={"email": "carla@example.com"})
    token = convidat.json()["accept_url"].rsplit("/", 1)[-1]
    acceptada = client.post(
        f"/invitacions/{token}/acceptar", json={"name": "Carla", "password": "secret123"}
    )
    assert acceptada.status_code == 201
    # El coordinador veu l’entitat en l’idioma de l’entitat.
    assert acceptada.json()["locale"] == "es"
    resposta = client.patch(
        "/entitat/idioma",
        headers={"Authorization": f"Bearer {acceptada.json()['token']}"},
        json={"locale": "en"},
    )
    assert resposta.status_code == 403
    assert resposta.json()["detail"] == "solo el responsable puede cambiar el idioma de la entidad"
    assert client.get("/sessio", headers=capcaleres).json()["locale"] == "es"


def test_la_previsualitzacio_de_la_invitacio_diu_l_idioma_de_l_entitat(
    sqlite_session_factory,
) -> None:
    client = _client(sqlite_session_factory)
    creada = alta_i_sessio(client, locale="en")
    capcaleres = {"Authorization": f"Bearer {creada['token']}"}
    convidat = client.post("/invitacions", headers=capcaleres, json={"email": "carla@example.com"})
    token = convidat.json()["accept_url"].rsplit("/", 1)[-1]
    previsio = client.get(f"/invitacions/{token}")
    assert previsio.status_code == 200
    assert previsio.json()["locale"] == "en"
