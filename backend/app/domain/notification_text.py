"""Text d’un avís per a canals que no tenen interfície pròpia (correu i Web Push).

L’idioma és el de l’entitat quan es va generar l’avís (`payload.locale`, ADR 0028).
Sense I/O.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from app.domain.notification import (
    CHANGE_DATE,
    CHANGE_END_TIME,
    CHANGE_START_TIME,
    Notification,
    NotificationType,
)
from app.domain.reservation import MADRID, as_utc
from app.i18n import translate

_CLAU_CANVI = {
    CHANGE_DATE: "notice.change.date",
    CHANGE_START_TIME: "notice.change.start_time",
    CHANGE_END_TIME: "notice.change.end_time",
}


@dataclass(frozen=True)
class PushMessage:
    title: str
    body: str
    url: str
    tag: str
    lang: str = "ca"


def _moment(iso: str) -> datetime | None:
    try:
        return as_utc(datetime.fromisoformat(iso)).astimezone(MADRID)
    except ValueError:
        return None


def _hora(moment: datetime) -> str:
    return f"{moment.hour:02d}:{moment.minute:02d}"


def descripcio_interval(starts_at: str, ends_at: str, locale: str = "ca") -> str:
    """«dilluns 9 de novembre, 17:00–18:00», en hora de Madrid i en l’idioma demanat."""
    inici = _moment(starts_at)
    fi = _moment(ends_at)
    if inici is None or fi is None:
        return f"{starts_at}–{ends_at}"
    dies = translate(locale, "date.weekdays").split("|")
    mesos = translate(locale, "date.months").split("|")
    elidits = translate(locale, "date.elided_months").split("|")
    mes = mesos[inici.month - 1]
    de = translate(locale, "date.de_elided" if mes in elidits else "date.de")
    return translate(locale, "date.pattern").format(
        weekday=dies[inici.weekday()],
        day=inici.day,
        de=de,
        month=mes,
        start=_hora(inici),
        end=_hora(fi),
    )


def _llista(items: list[str], locale: str) -> str:
    if len(items) <= 1:
        return "".join(items)
    return f"{', '.join(items[:-1])}{translate(locale, 'notice.list.and')}{items[-1]}"


def descripcio_canvis(changes: tuple[str, ...], locale: str = "ca") -> str:
    """«el dia i l’hora d’inici». Buit si no hi ha canvis coneguts."""
    return _llista(
        [translate(locale, _CLAU_CANVI[item]) for item in changes if item in _CLAU_CANVI],
        locale,
    )


def missatge_push(notification: Notification) -> PushMessage:
    payload = notification.payload
    locale = payload.locale
    original = descripcio_interval(payload.starts_at, payload.ends_at, locale)
    tag = f"avis-{notification.id}"
    url = f"/avisos?avis={notification.id}"
    if notification.type == NotificationType.RESERVATION_RESCHEDULED:
        parts = [translate(locale, "notice.push.before", interval=original)]
        if payload.new_starts_at and payload.new_ends_at:
            nou = descripcio_interval(payload.new_starts_at, payload.new_ends_at, locale)
            parts.append(translate(locale, "notice.push.after", interval=nou))
        canvis = descripcio_canvis(payload.changes, locale)
        if canvis:
            parts.append(translate(locale, "notice.push.changed", changes=canvis))
        if payload.reason:
            parts.append(translate(locale, "notice.push.reason", reason=payload.reason))
        return PushMessage(
            title=translate(locale, "notice.push.rescheduled.title", space=payload.space_name),
            body=" ".join(parts),
            url=url,
            tag=tag,
            lang=locale,
        )
    parts = [
        translate(locale, "notice.push.original", interval=original),
        translate(locale, "notice.push.cancelled_body"),
    ]
    if payload.reason:
        parts.append(translate(locale, "notice.push.reason", reason=payload.reason))
    return PushMessage(
        title=translate(locale, "notice.push.cancelled.title", space=payload.space_name),
        body=" ".join(parts),
        url=url,
        tag=tag,
        lang=locale,
    )
