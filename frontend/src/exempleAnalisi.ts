import { t } from "./i18n";
import type { ResumUsDto } from "./services/analisi";
import type { ReservaDto } from "./services/reserves";

export function resumExemple(): ResumUsDto {
  return {
    starts_at: "2026-08-31T22:00:00Z",
    ends_at: "2026-09-30T22:00:00Z",
    confirmed_count: 18,
    cancelled_count: 3,
    reserved_hours: 42,
    available_hours: 160,
    occupancy_ratio: 42 / 160,
    spaces: [
      {
        space_id: "ex-sala",
        space_name: t("landing.exemple.salaGran"),
        capacity: 80,
        confirmed_count: 8,
        cancelled_count: 1,
        reserved_hours: 18,
        available_hours: 40,
        occupancy_ratio: 18 / 40,
      },
      {
        space_id: "ex-assaig",
        space_name: t("landing.exemple.salaAssaig"),
        capacity: 25,
        confirmed_count: 6,
        cancelled_count: 1,
        reserved_hours: 14,
        available_hours: 40,
        occupancy_ratio: 14 / 40,
      },
      {
        space_id: "ex-taller",
        space_name: t("landing.exemple.taller"),
        capacity: 16,
        confirmed_count: 3,
        cancelled_count: 1,
        reserved_hours: 6,
        available_hours: 40,
        occupancy_ratio: 6 / 40,
      },
      {
        space_id: "ex-pati",
        space_name: t("analisi.exemple.patiCobert"),
        capacity: 50,
        confirmed_count: 1,
        cancelled_count: 0,
        reserved_hours: 4,
        available_hours: 40,
        occupancy_ratio: 4 / 40,
      },
    ],
  };
}

export function reservesExemple(): ReservaDto[] {
  return [
    {
      id: "ex-r1",
      space_id: "ex-sala",
      space_name: t("landing.exemple.salaGran"),
      starts_at: "2026-09-10T16:00:00Z",
      ends_at: "2026-09-10T18:00:00Z",
      status: "confirmed",
      mine: false,
      coordinator_name: "Carla Puig",
      attendance_count: 40,
      capacity: 80,
      min_attendance: 20,
      exceeds_capacity: false,
      below_min_attendance: false,
    },
    {
      id: "ex-r2",
      space_id: "ex-assaig",
      space_name: t("landing.exemple.salaAssaig"),
      starts_at: "2026-09-12T09:00:00Z",
      ends_at: "2026-09-12T11:00:00Z",
      status: "confirmed",
      mine: false,
      coordinator_name: "Marc Soler",
      attendance_count: null,
      capacity: 25,
      min_attendance: 8,
      exceeds_capacity: false,
      below_min_attendance: false,
    },
    {
      id: "ex-r3",
      space_id: "ex-taller",
      space_name: t("landing.exemple.taller"),
      starts_at: "2026-09-14T17:00:00Z",
      ends_at: "2026-09-14T19:00:00Z",
      status: "cancelled",
      mine: false,
      coordinator_name: "Carla Puig",
      attendance_count: 7,
      capacity: 16,
      min_attendance: 10,
      exceeds_capacity: false,
      below_min_attendance: true,
    },
  ];
}
