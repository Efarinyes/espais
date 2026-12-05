"""Concurrència de crear/reprogramar reserves amb SQLite de fitxer i BEGIN IMMEDIATE."""

from __future__ import annotations

import threading
from collections.abc import Iterator
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
from uuid import UUID
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.adapters.memory.identity import (
    FixedClock,
    PlainPasswordHasher,
    SequentialIdGenerator,
)
from app.adapters.memory.notifier import InMemoryNotifier
from app.adapters.sqlalchemy import models as _models  # noqa: F401
from app.adapters.sqlalchemy.base import Base
from app.adapters.sqlalchemy.identity import SqlAlchemyIdentityUnitOfWork
from app.adapters.sqlalchemy.reservations import SqlAlchemyReservationUnitOfWork
from app.adapters.sqlalchemy.spaces import SqlAlchemySpaceUnitOfWork
from app.adapters.system import UuidIdGenerator
from app.domain.errors import ReservationOverlapError
from app.domain.identity import MembershipRole
from app.domain.reservation import ReservationStatus, as_utc
from app.domain.space import Space, default_week_windows
from app.main import create_app
from app.usecases.accept_invitation import AcceptInvitation, AcceptInvitationCommand
from app.usecases.create_reservation import CreateReservation, CreateReservationCommand
from app.usecases.invite_coordinator import InviteCoordinator, InviteCoordinatorCommand
from app.usecases.register_entity import RegisterEntity, RegisterEntityCommand
from app.usecases.reschedule_reservation import (
    RescheduleReservation,
    RescheduleReservationCommand,
)
from tests.alta_http import alta_i_sessio

MADRID = ZoneInfo("Europe/Madrid")
NOW = datetime(2026, 9, 8, 12, 0, tzinfo=MADRID)
ENTITY_NAME = "AAVV Barri A"


class FixedTokenGenerator:
    def __init__(self, token: str = "token-coord") -> None:
        self._token = token

    def new(self) -> str:
        return self._token


@pytest.fixture
def file_factory(tmp_path: Path) -> Iterator[sessionmaker]:
    engine = create_engine(
        f"sqlite:///{tmp_path / 'espais.sqlite3'}",
        connect_args={"check_same_thread": False},
        future=True,
    )

    @event.listens_for(engine, "connect")
    def _fk(dbapi_connection, _record) -> None:  # type: ignore[no-untyped-def]
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False, future=True)
    try:
        yield factory
    finally:
        engine.dispose()


@dataclass(frozen=True)
class _Seed:
    entity_id: UUID
    coordinator_user_id: UUID
    space_a_id: UUID
    space_b_id: UUID | None


def _slot(hour: int, *, day: int = 8, duration_minutes: int = 60) -> tuple[datetime, datetime]:
    start = datetime(2026, 9, day, hour, 0, tzinfo=MADRID)
    return start, start + timedelta(minutes=duration_minutes)


def _space(space_id: UUID, entity_id: UUID, name: str) -> Space:
    return Space(
        id=space_id,
        entity_id=entity_id,
        name=name,
        capacity=40,
        equipment=None,
        min_attendance=None,
        active=True,
        created_at=NOW,
        windows=default_week_windows(),
    )


def _seed_entity_and_coordinator(factory: sessionmaker) -> _Seed:
    clock = FixedClock(NOW)
    ids = SequentialIdGenerator()
    id_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        reg = RegisterEntity(id_uow, clock, ids, PlainPasswordHasher()).execute(
            RegisterEntityCommand(
                entity_name=ENTITY_NAME,
                typology="associació de veïns",
                responsible_name="Anna",
                email="anna-conc@example.com",
                password="secret123",
            )
        )
    finally:
        id_uow.close()

    invite_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        InviteCoordinator(
            invite_uow,
            clock,
            ids,
            FixedTokenGenerator(),
        ).execute(
            InviteCoordinatorCommand(
                entity_id=reg.entity_id,
                actor_role=MembershipRole.RESPONSIBLE,
                email="carla-conc@example.com",
            )
        )
    finally:
        invite_uow.close()

    accept_uow = SqlAlchemyIdentityUnitOfWork(factory)
    try:
        coord = AcceptInvitation(accept_uow, clock, ids, PlainPasswordHasher()).execute(
            AcceptInvitationCommand(
                token="token-coord",
                name="Carla",
                password="secret123",
            )
        )
    finally:
        accept_uow.close()

    space_a_id = UUID(int=100)
    space_b_id = UUID(int=101)
    space_uow = SqlAlchemySpaceUnitOfWork(factory)
    try:
        space_uow.spaces.add(_space(space_a_id, reg.entity_id, "Sala 1"))
        space_uow.spaces.add(_space(space_b_id, reg.entity_id, "Sala 2"))
        space_uow.commit()
    finally:
        space_uow.close()

    return _Seed(
        entity_id=reg.entity_id,
        coordinator_user_id=coord.user_id,
        space_a_id=space_a_id,
        space_b_id=space_b_id,
    )


def _create_command(
    seed: _Seed,
    *,
    space_id: UUID,
    hour: int,
) -> CreateReservationCommand:
    start, end = _slot(hour)
    return CreateReservationCommand(
        entity_id=seed.entity_id,
        actor_user_id=seed.coordinator_user_id,
        actor_role=MembershipRole.COORDINATOR,
        actor_name="Carla",
        space_id=space_id,
        starts_at=start,
        ends_at=end,
        notes=None,
    )


def _confirmed_overlapping(
    factory: sessionmaker,
    seed: _Seed,
    *,
    space_id: UUID,
    hour: int,
) -> list:
    start, end = _slot(hour)
    uow = SqlAlchemyReservationUnitOfWork(factory)
    try:
        rows = uow.reservations.list_overlapping(
            seed.entity_id,
            space_id,
            as_utc(start),
            as_utc(end),
        )
        return [r for r in rows if r.status == ReservationStatus.CONFIRMED]
    finally:
        uow.close()


def _reservation_at(
    factory: sessionmaker,
    seed: _Seed,
    reservation_id: UUID,
) -> tuple[datetime, datetime] | None:
    uow = SqlAlchemyReservationUnitOfWork(factory)
    try:
        row = uow.reservations.get_by_id(seed.entity_id, reservation_id)
        if row is None:
            return None
        return row.starts_at, row.ends_at
    finally:
        uow.close()


def test_dues_creacions_mateixa_franja_una_guanya(file_factory: sessionmaker) -> None:
    seed = _seed_entity_and_coordinator(file_factory)
    cmd = _create_command(seed, space_id=seed.space_a_id, hour=10)
    barrier = threading.Barrier(2)
    outcomes: list[object] = []
    lock = threading.Lock()

    def worker() -> None:
        uow = SqlAlchemyReservationUnitOfWork(file_factory)
        try:
            barrier.wait()
            result = CreateReservation(uow, FixedClock(NOW), UuidIdGenerator()).execute(cmd)
            with lock:
                outcomes.append(result)
        except ReservationOverlapError as exc:
            with lock:
                outcomes.append(exc)
        finally:
            uow.close()

    threads = [threading.Thread(target=worker) for _ in range(2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert len(outcomes) == 2
    assert sum(1 for o in outcomes if isinstance(o, ReservationOverlapError)) == 1
    assert sum(1 for o in outcomes if not isinstance(o, ReservationOverlapError)) == 1
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_a_id, hour=10)) == 1


def test_dues_reprogramacions_cap_a_mateixa_franja(file_factory: sessionmaker) -> None:
    seed = _seed_entity_and_coordinator(file_factory)
    clock = FixedClock(NOW)
    ids = UuidIdGenerator()

    uow_setup = SqlAlchemyReservationUnitOfWork(file_factory)
    try:
        r1 = CreateReservation(uow_setup, clock, ids).execute(
            _create_command(seed, space_id=seed.space_a_id, hour=10)
        )
        r2 = CreateReservation(uow_setup, clock, ids).execute(
            _create_command(seed, space_id=seed.space_a_id, hour=12)
        )
    finally:
        uow_setup.close()

    dest_start, dest_end = _slot(14)
    orig_r1 = _slot(10)
    orig_r2 = _slot(12)
    barrier = threading.Barrier(2)
    outcomes: list[object] = []
    lock = threading.Lock()

    def worker(reservation_id: UUID) -> None:
        uow = SqlAlchemyReservationUnitOfWork(file_factory)
        notifier = InMemoryNotifier()
        try:
            barrier.wait()
            RescheduleReservation(uow, notifier, clock, UuidIdGenerator()).execute(
                RescheduleReservationCommand(
                    entity_id=seed.entity_id,
                    actor_user_id=seed.coordinator_user_id,
                    actor_role=MembershipRole.COORDINATOR,
                    actor_name="Carla",
                    entity_name=ENTITY_NAME,
                    reservation_id=reservation_id,
                    starts_at=dest_start,
                    ends_at=dest_end,
                )
            )
            with lock:
                outcomes.append("ok")
        except ReservationOverlapError as exc:
            with lock:
                outcomes.append(exc)
        finally:
            uow.close()

    t1 = threading.Thread(target=worker, args=(r1.reservation.id,))
    t2 = threading.Thread(target=worker, args=(r2.reservation.id,))
    t1.start()
    t2.start()
    t1.join()
    t2.join()

    assert len(outcomes) == 2
    assert sum(1 for o in outcomes if isinstance(o, ReservationOverlapError)) == 1
    assert sum(1 for o in outcomes if o == "ok") == 1
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_a_id, hour=14)) == 1

    at_r1 = _reservation_at(file_factory, seed, r1.reservation.id)
    at_r2 = _reservation_at(file_factory, seed, r2.reservation.id)
    assert at_r1 is not None and at_r2 is not None
    dest_utc = (as_utc(dest_start), as_utc(dest_end))
    moved = [rid for rid, slot in ((r1.reservation.id, at_r1), (r2.reservation.id, at_r2)) if slot == dest_utc]
    stayed = [
        (rid, slot)
        for rid, slot in ((r1.reservation.id, at_r1), (r2.reservation.id, at_r2))
        if slot != dest_utc
    ]
    assert len(moved) == 1
    assert len(stayed) == 1
    _rid_stayed, slot_stayed = stayed[0]
    orig_slots = {(as_utc(orig_r1[0]), as_utc(orig_r1[1])), (as_utc(orig_r2[0]), as_utc(orig_r2[1]))}
    assert slot_stayed in orig_slots


def test_dues_creacions_espais_diferents(file_factory: sessionmaker) -> None:
    seed = _seed_entity_and_coordinator(file_factory)
    cmd_a = _create_command(seed, space_id=seed.space_a_id, hour=10)
    cmd_b = _create_command(seed, space_id=seed.space_b_id, hour=10)
    barrier = threading.Barrier(2)
    failures: list[Exception] = []
    lock = threading.Lock()

    def worker(cmd: CreateReservationCommand) -> None:
        uow = SqlAlchemyReservationUnitOfWork(file_factory)
        try:
            barrier.wait()
            CreateReservation(uow, FixedClock(NOW), UuidIdGenerator()).execute(cmd)
        except Exception as exc:  # noqa: BLE001 — recollir qualsevol fallada del fil
            with lock:
                failures.append(exc)
        finally:
            uow.close()

    threads = [
        threading.Thread(target=worker, args=(cmd_a,)),
        threading.Thread(target=worker, args=(cmd_b,)),
    ]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert failures == []
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_a_id, hour=10)) == 1
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_b_id, hour=10)) == 1


def test_dues_creacions_franges_consecutives_adjacents(file_factory: sessionmaker) -> None:
    seed = _seed_entity_and_coordinator(file_factory)
    cmd_first = _create_command(seed, space_id=seed.space_a_id, hour=10)
    cmd_second = _create_command(seed, space_id=seed.space_a_id, hour=11)
    barrier = threading.Barrier(2)
    failures: list[Exception] = []
    lock = threading.Lock()

    def worker(cmd: CreateReservationCommand) -> None:
        uow = SqlAlchemyReservationUnitOfWork(file_factory)
        try:
            barrier.wait()
            CreateReservation(uow, FixedClock(NOW), UuidIdGenerator()).execute(cmd)
        except Exception as exc:  # noqa: BLE001 — recollir qualsevol fallada del fil
            with lock:
                failures.append(exc)
        finally:
            uow.close()

    threads = [
        threading.Thread(target=worker, args=(cmd_first,)),
        threading.Thread(target=worker, args=(cmd_second,)),
    ]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert failures == []
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_a_id, hour=10)) == 1
    assert len(_confirmed_overlapping(file_factory, seed, space_id=seed.space_a_id, hour=11)) == 1


def _slot_iso(hour: int) -> tuple[str, str]:
    start, end = _slot(hour)
    return start.isoformat(), end.isoformat()


def test_api_creacions_concurrents_201_i_409(file_factory: sessionmaker) -> None:
    client = TestClient(create_app(session_factory=file_factory))
    created = alta_i_sessio(client, email="anna-api-conc@example.com")
    headers_resp = {"Authorization": f"Bearer {created['token']}"}

    invited = client.post(
        "/invitacions",
        headers=headers_resp,
        json={"email": "carla-api-conc@example.com"},
    )
    assert invited.status_code == 201
    token = invited.json()["accept_url"].rsplit("/", 1)[-1]
    accepted = client.post(
        f"/invitacions/{token}/acceptar",
        json={"name": "Carla", "password": "secret123"},
    )
    assert accepted.status_code == 201
    headers_coord = {"Authorization": f"Bearer {accepted.json()['token']}"}

    space = client.post(
        "/espais",
        headers=headers_resp,
        json={"name": "Sala 1", "capacity": 40},
    )
    assert space.status_code == 201
    space_id = space.json()["id"]
    start, end = _slot_iso(10)

    barrier = threading.Barrier(2)
    status_codes: list[int] = []
    lock = threading.Lock()

    def post_reserve() -> None:
        barrier.wait()
        response = client.post(
            "/reserves",
            headers=headers_coord,
            json={"space_id": space_id, "starts_at": start, "ends_at": end},
        )
        with lock:
            status_codes.append(response.status_code)

    threads = [threading.Thread(target=post_reserve) for _ in range(2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert sorted(status_codes) == [201, 409]

    reader = SqlAlchemyReservationUnitOfWork(file_factory)
    try:
        entity_id = UUID(str(created["entity_id"]))
        s_at, e_at = _slot(10)
        rows = reader.reservations.list_overlapping(
            entity_id,
            UUID(space_id),
            as_utc(s_at),
            as_utc(e_at),
        )
        confirmed = [r for r in rows if r.status == ReservationStatus.CONFIRMED]
    finally:
        reader.close()
    assert len(confirmed) == 1


def test_begin_immediate_despres_d_una_lectura_falla(file_factory: sessionmaker) -> None:
    seed = _seed_entity_and_coordinator(file_factory)
    preparacio = SqlAlchemyReservationUnitOfWork(file_factory)
    try:
        creada = CreateReservation(preparacio, FixedClock(NOW), UuidIdGenerator()).execute(
            _create_command(seed, space_id=seed.space_a_id, hour=10)
        )
    finally:
        preparacio.close()

    uow = SqlAlchemyReservationUnitOfWork(file_factory)
    try:
        reserva = uow.reservations.get_by_id(seed.entity_id, creada.reservation.id)
        assert reserva is not None
        with pytest.raises(RuntimeError, match="begin_immediate"):
            uow.begin_immediate()
    finally:
        uow.close()