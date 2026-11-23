import type { RolSessio } from "./services/identitat";
import type { ReservaDto } from "./services/reserves";
import { etiquetaLocale, t } from "./i18n";
import { horaMadrid } from "./utils/formatData";
import "temporal-polyfill/global";

export type FranjaReserva = {
  starts_at: string;
  ends_at: string;
};

/**
 * «Persones previstes»: el nombre de persones que el coordinador o el responsable preveu que
 * participaran. És una dada de planificació, no una assistència real. Els noms tècnics
 * (`attendance_count`, `parseCompteAssistencia`, `/assistencia`) són històrics i no es canvien.
 */
export function errorPersonesPrevistes(): string {
  return t("personesPrevistes.errorEnter");
}

/** Avís suau, mai bloquejant: la previsió no canvia cap regla de reserva. */
export function avisPrevisioAforament(
  previsio: number | null,
  aforament: number,
  minim: number | null = null,
): string {
  if (previsio == null) {
    return "";
  }
  if (previsio > aforament) {
    return t("personesPrevistes.superaAforament");
  }
  if (minim != null && previsio < minim) {
    return t("personesPrevistes.minimAforament");
  }
  return "";
}

export function parseCompteAssistencia(valor: unknown): number | null {
  const text = String(valor ?? "").trim();
  if (text === "") {
    return null;
  }
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0) {
    return null;
  }
  return n;
}

export type AmbitVista = {
  rol: RolSessio;
  espaiId: string;
  coordinadorId: string;
};

/** Sense sala, el coordinador només veu les seves. Amb sala, només la disponibilitat d’aquella sala. */
export function reservaVisible(item: ReservaDto, ambit: AmbitVista): boolean {
  if (ambit.rol !== "responsible") {
    if (ambit.espaiId === "") {
      return item.mine;
    }
    return item.space_id === ambit.espaiId;
  }
  if (ambit.espaiId !== "" && item.space_id !== ambit.espaiId) {
    return false;
  }
  const coordinadorId = ambit.coordinadorId.trim();
  if (!coordinadorId) {
    return true;
  }
  return item.coordinator_id === coordinadorId;
}

export type PaperReserva = "teva" | "ocupada" | "altra";

export type FilaReserva = {
  id: string;
  data: string;
  espai: string;
  interval: string;
  propietat: string;
  paper: PaperReserva;
  obrible: boolean;
};

export function filaReserva(item: ReservaDto, rol: RolSessio): FilaReserva {
  const data = new Intl.DateTimeFormat(etiquetaLocale.value, {
    timeZone: "Europe/Madrid",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(item.starts_at));
  let propietat: string;
  let paper: PaperReserva;
  if (item.status === "cancelled") {
    propietat = t("reserva.anullada");
    paper = "altra";
  } else if (rol === "responsible") {
    propietat = item.coordinator_name?.trim() || t("reserva.reserva");
    paper = "altra";
  } else if (item.mine) {
    propietat = t("reserva.teva");
    paper = "teva";
  } else {
    propietat = t("reserva.ocupat");
    paper = "ocupada";
  }
  return {
    id: item.id,
    data,
    espai: item.space_name?.trim() || t("reserva.espai"),
    interval: `${horaMadrid(item.starts_at)}–${horaMadrid(item.ends_at)}`,
    propietat,
    paper,
    obrible: item.mine || rol === "responsible",
  };
}

export function cobreixInstant(reserva: Pick<ReservaDto, "starts_at" | "ends_at">, instant: Temporal.Instant): boolean {
  const inici = Temporal.Instant.from(reserva.starts_at);
  const fi = Temporal.Instant.from(reserva.ends_at);
  return Temporal.Instant.compare(instant, inici) >= 0 && Temporal.Instant.compare(instant, fi) < 0;
}

const ZONA_CALENDARI = "Europe/Madrid";

function instantLimit(dia: Temporal.PlainDate, hora: string, esFi: boolean): Temporal.ZonedDateTime {
  if (esFi && hora.startsWith("24:")) {
    return Temporal.ZonedDateTime.from({
      timeZone: ZONA_CALENDARI,
      year: dia.year,
      month: dia.month,
      day: dia.day,
      hour: 23,
      minute: 59,
    });
  }
  const [hour, minute] = hora.split(":").map((part) => Number(part));
  return Temporal.ZonedDateTime.from({
    timeZone: ZONA_CALENDARI,
    year: dia.year,
    month: dia.month,
    day: dia.day,
    hour,
    minute,
  });
}

/** El mateix interval que la graella: setmana de dilluns a diumenge, o el dia, amb els límits horaris. */
export function rangVisible(
  dia: Temporal.PlainDate,
  unDia: boolean,
  iniciHora: string,
  fiHora: string,
): { start: Temporal.ZonedDateTime; end: Temporal.ZonedDateTime } {
  if (unDia) {
    return { start: instantLimit(dia, iniciHora, false), end: instantLimit(dia, fiHora, true) };
  }
  const dilluns = dia.subtract({ days: dia.dayOfWeek - 1 });
  const diumenge = dilluns.add({ days: 6 });
  return { start: instantLimit(dilluns, iniciHora, false), end: instantLimit(diumenge, fiHora, true) };
}

export function etiquetaPeriode(dia: Temporal.PlainDate, unDia: boolean): string {
  const format = new Intl.DateTimeFormat(etiquetaLocale.value, {
    timeZone: ZONA_CALENDARI,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (unDia) {
    return new Intl.DateTimeFormat(etiquetaLocale.value, {
      timeZone: ZONA_CALENDARI,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(dia.toZonedDateTime(ZONA_CALENDARI).toInstant().epochMilliseconds);
  }
  const dilluns = dia.subtract({ days: dia.dayOfWeek - 1 });
  const diumenge = dilluns.add({ days: 6 });
  const aMilis = (data: Temporal.PlainDate) => data.toZonedDateTime(ZONA_CALENDARI).toInstant().epochMilliseconds;
  return `${format.format(aMilis(dilluns))} – ${format.format(aMilis(diumenge))}`;
}

export function titolReserva(item: ReservaDto, role: RolSessio, salaSeleccionada = false): string {
  if (!item.mine && role !== "responsible") {
    return t("reserva.ocupat");
  }
  if (role === "responsible") {
    return item.coordinator_name?.trim() || t("reserva.reserva");
  }
  if (salaSeleccionada) {
    return t("reserva.teva");
  }
  return item.space_name?.trim() || t("reserva.tu");
}

export function classesReserva(item: ReservaDto, role: RolSessio): string[] {
  if (role === "responsible") {
    return [];
  }
  return [item.mine ? "reserva-propia" : "reserva-ocupada"];
}

export function nomAccessibleReserva(item: ReservaDto, role: RolSessio, salaSeleccionada = false): string {
  const quan = new Intl.DateTimeFormat(etiquetaLocale.value, {
    timeZone: "Europe/Madrid",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(item.starts_at));
  const fi = new Intl.DateTimeFormat(etiquetaLocale.value, {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(item.ends_at));
  const interval = t("reserva.interval", { quan, fi });
  const espai = item.space_name?.trim() || t("reserva.espai");
  if (!item.mine && role !== "responsible") {
    return t("reserva.nomOcupat", { espai, interval });
  }
  if (role === "responsible") {
    const qui = item.coordinator_name?.trim() || t("reserva.reserva");
    return t("reserva.nomResponsable", { espai, qui, interval });
  }
  if (salaSeleccionada) {
    return t("reserva.nomTeva", { espai, interval });
  }
  return t("reserva.nomSimple", { espai, interval });
}

export const DURADES_RESERVA_MINUTS = [30, 60, 90, 120, 180] as const;
export const DURADA_PER_DEFECTE_MINUTS = 60;

export function etiquetaDurada(minuts: number): string {
  if (minuts < 60) {
    return t("durada.min", { n: minuts });
  }
  const hores = Math.floor(minuts / 60);
  const resta = minuts % 60;
  if (resta === 0) {
    return t("durada.h", { n: hores });
  }
  return t("durada.hmin", { h: hores, m: resta });
}

export function arrodoneixInici(dateTime: Temporal.ZonedDateTime): Temporal.ZonedDateTime {
  const minute = dateTime.minute < 30 ? 0 : 30;
  return dateTime.with({
    minute,
    second: 0,
    millisecond: 0,
    microsecond: 0,
    nanosecond: 0,
  });
}

export function franjaDesDeInici(
  inici: Temporal.ZonedDateTime,
  duradaMinuts: number = DURADA_PER_DEFECTE_MINUTS,
): FranjaReserva {
  const start = arrodoneixInici(inici);
  return {
    starts_at: start.toInstant().toString(),
    ends_at: start.add({ minutes: duradaMinuts }).toInstant().toString(),
  };
}

export function arrodoneixClicAFranja(
  dateTime: Temporal.ZonedDateTime,
  duradaMinuts: number = DURADA_PER_DEFECTE_MINUTS,
): FranjaReserva {
  return franjaDesDeInici(dateTime, duradaMinuts);
}

export function valorRangAIso(valor: unknown): string {
  if (valor && typeof valor === "object" && "toInstant" in valor && typeof valor.toInstant === "function") {
    return (valor as Temporal.ZonedDateTime).toInstant().toString();
  }
  if (valor && typeof valor === "object" && "epochNanoseconds" in valor) {
    return Temporal.Instant.fromEpochNanoseconds(
      (valor as Temporal.Instant).epochNanoseconds,
    ).toString();
  }
  const text = String(valor);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return Temporal.PlainDate.from(text).toZonedDateTime("Europe/Madrid").toInstant().toString();
  }
  return Temporal.Instant.from(text.replace(" ", "T")).toString();
}
