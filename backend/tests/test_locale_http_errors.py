"""Els errors sense sessió surten en l’idioma que el client declara; sense capçalera, en català."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import create_app


def _client(sqlite_session_factory) -> TestClient:
    return TestClient(create_app(session_factory=sqlite_session_factory))


def test_sense_capcalera_l_error_es_en_catala_i_porta_un_codi(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.get("/sessio")
    assert resposta.status_code == 401
    assert resposta.json() == {"detail": "cal iniciar sessió", "code": "session.login_required"}


def test_l_idioma_de_la_capcalera_tradueix_l_error(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    assert client.get("/sessio", headers={"X-Espais-Idioma": "es"}).json()["detail"] == (
        "hay que iniciar sesión"
    )
    assert client.get("/sessio", headers={"X-Espais-Idioma": "en"}).json()["detail"] == (
        "you need to sign in"
    )


def test_un_idioma_desconegut_a_la_capcalera_es_el_catala(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.get("/sessio", headers={"X-Espais-Idioma": "fr"})
    assert resposta.json()["detail"] == "cal iniciar sessió"


def test_accept_language_del_navegador_no_decideix_l_idioma(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.get("/sessio", headers={"Accept-Language": "en-GB,en;q=0.9"})
    assert resposta.json()["detail"] == "cal iniciar sessió"


def test_el_login_fallit_es_tradueix_per_capcalera(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.post(
        "/sessio",
        headers={"X-Espais-Idioma": "es"},
        json={"email": "ningu@example.com", "password": "x", "channel": "c"},
    )
    assert resposta.status_code == 401
    assert resposta.json()["detail"] == "correo o contraseña incorrectos"


def test_l_alta_amb_idioma_respon_en_aquell_idioma(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.post(
        "/registre",
        json={
            "entity_name": "Club",
            "responsible_name": "Anna",
            "email": "anna@example.com",
            "password": "secret123",
            "locale": "en",
        },
    )
    assert resposta.status_code == 201
    assert resposta.json()["lliurament"] == "unavailable"
    assert resposta.json()["detall"].startswith("The account has been created")


def test_l_alta_amb_idioma_invalid_es_rebutja_en_l_idioma_de_la_capcalera(
    sqlite_session_factory,
) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.post(
        "/registre",
        headers={"X-Espais-Idioma": "es"},
        json={
            "entity_name": "Club",
            "responsible_name": "Anna",
            "email": "anna@example.com",
            "password": "secret123",
            "locale": "fr",
        },
    )
    assert resposta.status_code == 400
    assert resposta.json()["detail"] == "este idioma no es válido"


def test_un_error_de_validacio_de_domini_porta_el_missatge_traduit(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.post(
        "/registre",
        headers={"X-Espais-Idioma": "en"},
        json={
            "entity_name": "  ",
            "responsible_name": "Anna",
            "email": "anna@example.com",
            "password": "secret123",
        },
    )
    assert resposta.status_code == 400
    assert resposta.json()["detail"] == "the organisation name is required"
    assert resposta.json()["code"] == "registration.entity_name_required"


def test_la_recuperacio_respon_en_l_idioma_demanat(sqlite_session_factory) -> None:
    client = _client(sqlite_session_factory)
    resposta = client.post(
        "/recuperacio", headers={"X-Espais-Idioma": "es"}, json={"email": "x@example.com"}
    )
    assert resposta.status_code == 200
    assert resposta.json()["detall"].startswith("Si este correo tiene una cuenta")
