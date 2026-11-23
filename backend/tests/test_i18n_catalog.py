"""Els tres catàlegs del backend són coherents amb el català (ADR 0028)."""

from __future__ import annotations

import re
from pathlib import Path
from string import Formatter

import pytest

from app.domain import errors as errors_module
from app.domain.authorization import POLITICA, Accio
from app.domain.errors import CodedError
from app.i18n import CATALEGS, translate

APP = Path(__file__).resolve().parents[1] / "app"
# Claus que poden ser buides en algun idioma perquè no hi aplica (p. ex. l’elisió catalana).
PODEN_SER_BUIDES = {"date.de", "date.de_elided", "date.elided_months"}


def _camps(text: str) -> set[str]:
    return {nom for _, nom, _, _ in Formatter().parse(text) if nom}


def test_es_i_en_tenen_les_mateixes_claus_que_el_catala() -> None:
    claus = set(CATALEGS["ca"])
    assert set(CATALEGS["es"]) == claus
    assert set(CATALEGS["en"]) == claus


@pytest.mark.parametrize("locale", ["es", "en"])
def test_cap_missatge_traduit_es_buit_ni_queda_en_catala_sense_motiu(locale: str) -> None:
    for clau, text in CATALEGS[locale].items():
        if clau not in PODEN_SER_BUIDES:
            assert text.strip(), f"{locale}:{clau} és buit"


@pytest.mark.parametrize("locale", ["es", "en"])
def test_les_traduccions_porten_els_mateixos_parametres(locale: str) -> None:
    for clau, text in CATALEGS["ca"].items():
        assert _camps(CATALEGS[locale][clau]) == _camps(text), f"{locale}:{clau}"


def test_cada_accio_te_el_seu_missatge_de_permis_en_els_tres_idiomes() -> None:
    for accio in Accio:
        regla = POLITICA[accio]
        for locale in ("ca", "es", "en"):
            assert f"forbidden.{accio.value}" in CATALEGS[locale]
            if regla.alie is not None:
                assert f"forbidden.{accio.value}.alie" in CATALEGS[locale]


def test_el_missatge_en_catala_de_la_politica_coincideix_amb_el_cataleg() -> None:
    for accio, regla in POLITICA.items():
        assert CATALEGS["ca"][f"forbidden.{accio.value}"] == regla.denegat
        if regla.alie is not None:
            assert CATALEGS["ca"][f"forbidden.{accio.value}.alie"] == regla.alie


def test_els_codis_dels_errors_de_domini_existeixen_al_cataleg() -> None:
    for nom in dir(errors_module):
        classe = getattr(errors_module, nom)
        if isinstance(classe, type) and issubclass(classe, CodedError) and classe.code:
            assert classe.code in CATALEGS["ca"], f"{nom}: {classe.code}"


def test_tots_els_codis_escrits_al_codi_existeixen_al_cataleg() -> None:
    patro = re.compile(r'(?:code=|problem\(\d+, )"([a-z_]+(?:\.[a-z_]+)+)"')
    trobats: set[str] = set()
    for fitxer in APP.rglob("*.py"):
        trobats.update(patro.findall(fitxer.read_text(encoding="utf-8")))
    assert trobats
    for codi in sorted(trobats):
        assert codi in CATALEGS["ca"], codi


def test_els_codis_dinamics_de_sessio_existeixen() -> None:
    for scope in ("cooldown", "channel", "ip"):
        assert f"login.limit.{scope}" in CATALEGS["ca"]
    for motiu in ("expired", "reused", "locked", "superseded", "disconnected", "channel"):
        assert f"login.closed.{motiu}" in CATALEGS["ca"]


def test_translate_cau_al_catala_i_ignora_idiomes_desconeguts() -> None:
    assert translate("fr", "session.invalid") == "sessió invàlida"
    assert translate("es", "session.invalid") == "sesión no válida"
    assert translate("en", "session.invalid") == "invalid session"
    assert translate("ca", "mail.invitation.subject", entity="AAVV") == "Invitació a AAVV"
