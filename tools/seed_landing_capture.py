#!/usr/bin/env python3
"""Dades de prova per a captures de la landing. No s’usa en producció.

La base és sempre `tmp/landing-capture.sqlite3` del repositori. Una `DATABASE_URL`
ja definida a l’entorn no es llegeix, no es connecta i no s’esborra.
"""

from __future__ import annotations

import os
import sys
from dataclasses import replace
from datetime import datetime, timedelta
from pathlib import Path
from uuid import UUID
from zoneinfo import ZoneInfo

ARREL = Path(__file__).resolve().parents[1]
DESTI = (ARREL / "tmp" / "landing-capture.sqlite3").resolve()
URL_CAPTURA = f"sqlite:///{DESTI}"


def _ruta_sqlite(url: str) -> Path | None:
    prefix = "sqlite:///"
    if not url.startswith(prefix):
        return None
    ruta = url[len(prefix) :]
    if not ruta or ruta == ":memory:":
        return None
    return Path(ruta)


def _fixar_base_de_captures() -> None:
    """Força la URL temporal abans de carregar l’app. No toca cap altra base."""
    if DESTI.name != "landing-capture.sqlite3" or DESTI.parent != (ARREL / "tmp").resolve():
        print("La base de captures no és el fitxer temporal previst.", file=sys.stderr)
        raise SystemExit(2)
    aliena = os.environ.get("DATABASE_URL")
    if aliena:
        ruta = _ruta_sqlite(aliena)
        if ruta is not None and ruta.resolve() == DESTI:
            print(
                "DATABASE_URL ja apunta a la base de captures. No s’executa.",
                file=sys.stderr,
            )
            raise SystemExit(2)
    os.environ["DATABASE_URL"] = URL_CAPTURA


_fixar_base_de_captures()

from app.adapters.memory.identity import FixedClock, SequentialIdGenerator
from app.adapters.memory.notifier import InMemoryNotifier
from app.adapters.security import BcryptPasswordHasher
from app.adapters.sqlalchemy.engine import database_url
from app.adapters.sqlalchemy.identity import SqlAlchemyIdentityUnitOfWork
from app.adapters.sqlalchemy.reservations import (
    SqlAlchemyReservationUnitOfWork,
)
from app.adapters.sqlalchemy.schema import bootstrap_session_factory
from app.adapters.sqlalchemy.spaces import SqlAlchemySpaceUnitOfWork
from app.domain.identity import MembershipRole
from app.domain.space import Space, default_week_windows
from app.ports.invitation_mail import NoInvitationMailer
from app.usecases.accept_invitation import (
    AcceptInvitation,
    AcceptInvitationCommand,
)
from app.usecases.create_reservation import (
    CreateReservation,
    CreateReservationCommand,
)
from app.usecases.invite_coordinator import (
    InviteCoordinator,
    InviteCoordinatorCommand,
)
from app.usecases.register_entity import (
    RegisterEntity,
    RegisterEntityCommand,
)
from app.usecases.reschedule_reservation import (
    RescheduleReservation,
    RescheduleReservationCommand,
)

MADRID = ZoneInfo("Europe/Madrid")
NOW = datetime(2026, 9, 15, 10, 0, tzinfo=MADRID)
TOKEN_INVITACIO = "token-captura-landing"


class FixedTokenGenerator:
    def new(self) -> str:
        return TOKEN_INVITACIO


def _activar_entitat(factory) -> tuple[UUID, UUID]:
    clock = FixedClock(NOW)
    ids = SequentialIdGenerator()
    id_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        reg = RegisterEntity(id_uow, clock, ids, BcryptPasswordHasher()).execute(
            RegisterEntityCommand(
                entity_name="Associació Cultural Demo",
                typology="associació de veïns",
                responsible_name="Rita Responsable",
                email="rita.landing@example.com",
                password="secret123",
            )
        )
        entity = id_uow.entities.get_by_id(reg.entity_id)
        user = id_uow.users.get_by_id(reg.user_id)
        assert entity is not None and user is not None
        ara = clock.now()
        id_uow.entities.save(replace(entity, activated_at=ara))
        id_uow.users.save(replace(user, email_verified_at=ara))
        id_uow.commit()
    finally:
        id_uow.close()
    return reg.entity_id, reg.user_id


def _esborrar_nomes_la_base_de_captures() -> None:
    if os.environ.get("DATABASE_URL") != URL_CAPTURA or database_url() != URL_CAPTURA:
        print("La URL efectiva no és la base temporal de captures.", file=sys.stderr)
        raise SystemExit(2)
    if DESTI.resolve() != (ARREL / "tmp" / "landing-capture.sqlite3").resolve():
        print("S’ha refusat esborrar un fitxer que no és la base de captures.", file=sys.stderr)
        raise SystemExit(2)
    DESTI.parent.mkdir(parents=True, exist_ok=True)
    if DESTI.exists():
        DESTI.unlink()


def main() -> None:
    _esborrar_nomes_la_base_de_captures()
    factory = bootstrap_session_factory()
    entity_id, resp_id = _activar_entitat(factory)
    clock = FixedClock(NOW)
    ids_invitacio = SequentialIdGenerator()

    invite_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        InviteCoordinator(
            invite_uow,
            clock,
            ids_invitacio,
            FixedTokenGenerator(),
            NoInvitationMailer(),
        ).execute(
            InviteCoordinatorCommand(
                entity_id=entity_id,
                actor_role=MembershipRole.RESPONSIBLE,
                email="carla.landing@example.com",
            )
        )
    finally:
        invite_uow.close()

    ids_accept = SequentialIdGenerator()

    accept_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        coord = AcceptInvitation(accept_uow, clock, ids_accept, BcryptPasswordHasher()).execute(
            AcceptInvitationCommand(
                token=TOKEN_INVITACIO,
                name="Carla Coordinadora",
                password="secret123",
            )
        )
    finally:
        accept_uow.close()

    space_uow = SqlAlchemySpaceUnitOfWork(factory)
    space_a = UUID(int=501)
    space_b = UUID(int=502)
    try:
        for sid, nom in ((space_a, "Sala lectura"), (space_b, "Sala activitats")):
            space_uow.spaces.add(
                Space(
                    id=sid,
                    entity_id=entity_id,
                    name=nom,
                    capacity=30,
                    equipment="Projector i cadires",
                    min_attendance=None,
                    active=True,
                    created_at=NOW,
                    windows=default_week_windows(),
                )
            )
        space_uow.commit()
    finally:
        space_uow.close()

    start = datetime(2026, 9, 22, 17, 0, tzinfo=MADRID)
    end = start + timedelta(hours=1)
    ids_reserves = SequentialIdGenerator()

    res_uow = SqlAlchemyReservationUnitOfWork(factory)
    try:
        created = CreateReservation(res_uow, clock, ids_reserves).execute(
            CreateReservationCommand(
                entity_id=entity_id,
                actor_user_id=coord.user_id,
                actor_role=MembershipRole.COORDINATOR,
                actor_name="Carla Coordinadora",
                space_id=space_a,
                starts_at=start,
                ends_at=end,
                notes=None,
            )
        )
        RescheduleReservation(res_uow, InMemoryNotifier(), clock, ids_reserves).execute(
            RescheduleReservationCommand(
                entity_id=entity_id,
                actor_user_id=resp_id,
                actor_role=MembershipRole.RESPONSIBLE,
                actor_name="Rita Responsable",
                entity_name="Associació Cultural Demo",
                reservation_id=created.reservation.id,
                starts_at=start + timedelta(hours=1),
                ends_at=end + timedelta(hours=1),
                reason="Canvi d’horari per a la captura",
            )
        )
        # Reserva extra per a estadístiques.
        CreateReservation(res_uow, clock, ids_reserves).execute(
            CreateReservationCommand(
                entity_id=entity_id,
                actor_user_id=coord.user_id,
                actor_role=MembershipRole.COORDINATOR,
                actor_name="Carla Coordinadora",
                space_id=space_b,
                starts_at=datetime(2026, 9, 18, 10, 0, tzinfo=MADRID),
                ends_at=datetime(2026, 9, 18, 12, 0, tzinfo=MADRID),
                notes=None,
            )
        )
        CreateReservation(res_uow, clock, ids_reserves).execute(
            CreateReservationCommand(
                entity_id=entity_id,
                actor_user_id=coord.user_id,
                actor_role=MembershipRole.COORDINATOR,
                actor_name="Carla Coordinadora",
                space_id=space_a,
                starts_at=datetime(2026, 12, 5, 17, 0, tzinfo=MADRID),
                ends_at=datetime(2026, 12, 5, 18, 0, tzinfo=MADRID),
                notes=None,
            )
        )
    finally:
        res_uow.close()

    print("entity_id", entity_id)
    print("responsable", "rita.landing@example.com")
    print("coordinador", "carla.landing@example.com")
    print("password", "secret123")
    print("database", DESTI)


if __name__ == "__main__":
    main()