"""Missatges del backend en català: l’idioma original i la referència de les traduccions."""

from __future__ import annotations

MISSATGES: dict[str, str] = {
    # Sessió i inici de sessió
    "session.login_required": "cal iniciar sessió",
    "session.invalid": "sessió invàlida",
    "login.bad_credentials": "email o contrasenya incorrectes",
    "login.email_not_verified": "Verifica el correu abans d’iniciar sessió.",
    "login.connection": "La connexió de verificació no és vàlida. Torna a iniciar el procés.",
    "login.code_wrong": "El codi no és correcte.",
    "login.limit.cooldown": "Ja hem enviat un codi a aquesta finestra. Espera uns segons per demanar-ne un altre.",
    "login.limit.channel": "Massa codis en aquesta finestra. Torna-ho a provar més tard.",
    "login.limit.ip": "Massa codis demanats. Torna-ho a provar més tard.",
    "login.closed.expired": "El codi ha caducat. Torna a iniciar el procés.",
    "login.closed.reused": "Aquest codi ja s’ha fet servir. Torna a iniciar el procés.",
    "login.closed.locked": "Has exhaurit els intents. Torna a iniciar el procés.",
    "login.closed.superseded": "Aquest codi ja no és vàlid. Torna a iniciar el procés.",
    "login.closed.disconnected": "S’ha tallat la connexió. Torna a iniciar el procés.",
    "login.closed.channel": "La verificació no correspon a aquesta connexió. Torna a iniciar el procés.",
    # Alta, verificació i recuperació
    "register.not_completed": "No s’ha pogut completar el registre. Revisa les dades o inicia la sessió.",
    "register.sent": (
        "T’hem enviat un correu per verificar l’adreça. "
        "Obre l’enllaç per activar el compte. Caduca al cap de 24 hores."
    ),
    "register.no_mail": (
        "El compte s’ha creat, però no hem pogut enviar el correu de verificació. Demana’n un altre."
    ),
    "register.resend": (
        "Si aquest correu té un registre pendent de verificar, rebràs un enllaç. "
        "Caduca al cap de 24 hores."
    ),
    "register.verified": "El correu s’ha verificat i l’entitat ja està activa. Ara pots iniciar sessió.",
    "link.invalid": "Aquest enllaç no és vàlid o ha caducat. Demana’n un de nou.",
    "recovery.requested": (
        "Si aquest correu té un compte, rebràs un enllaç per triar una contrasenya nova. "
        "Caduca al cap d’una hora."
    ),
    "recovery.done": "La contrasenya s’ha actualitzat correctament. Ara pots iniciar sessió.",
    "registration.entity_name_required": "el nom de l’entitat és obligatori",
    "registration.responsible_name_required": "el nom del responsable és obligatori",
    "registration.coordinator_name_required": "el nom del coordinador és obligatori",
    "registration.email_required": "l’email és obligatori",
    "registration.password_short": "la contrasenya és massa curta",
    "registration.password_long": "la contrasenya és massa llarga",
    "registration.locale_invalid": "aquest idioma no és vàlid",
    # Invitacions
    "invitation.email_registered": "aquest email ja està registrat",
    "invitation.not_found": "aquesta invitació no existeix",
    "invitation.expired": "aquesta invitació ha caducat",
    "invitation.accepted": "aquesta invitació ja s’ha acceptat",
    "invitation.entity_inactive": "L’entitat encara no està activa.",
    # Entitat
    "palette.invalid": "aquesta paleta no és vàlida",
    "locale.invalid": "aquest idioma no és vàlid",
    # Espais
    "space.not_found": "aquest espai no existeix a l’entitat",
    "space.name_duplicate": "aquest nom d’espai ja existeix a l’entitat",
    "space.name_required": "el nom de l’espai és obligatori",
    "space.capacity_invalid": "l’aforament ha de ser un enter positiu",
    "space.min_invalid": "l’aforament mínim ha de ser un enter igual o superior a zero",
    "space.windows_required": "cal almenys una finestra de disponibilitat",
    "space.weekday_invalid": "el dia de la setmana no és vàlid",
    "space.window_order": "l’hora d’inici ha de ser anterior a la de fi",
    "space.window_overlap": "les finestres del mateix dia no es poden solapar",
    # Reserves
    "reservation.not_found": "aquesta reserva no existeix a l’entitat",
    "reservation.overlap": "aquest interval ja està ocupat",
    "reservation.time_order": "l’hora d’inici ha de ser anterior a la de fi",
    "reservation.space_inactive": "aquest espai no està actiu",
    "reservation.outside_hours": "l’interval queda fora de l’horari de l’espai",
    "reservation.already_cancelled": "aquesta reserva ja està anul·lada",
    "reservation.cancelled_no_reschedule": "no es pot reprogramar una reserva anul·lada",
    "attendance.cancelled": "no es poden indicar les persones previstes d’una reserva anul·lada",
    "attendance.invalid": "les persones previstes han de ser un enter ≥ 0",
    # Avisos i notificacions al dispositiu
    "notice.not_found": "aquest avís no existeix",
    "notice.not_read": "només es poden arxivar avisos ja llegits",
    "push.disabled": "les notificacions del dispositiu no estan activades",
    "push.endpoint_invalid": "l’endpoint de la subscripció no és vàlid",
    "push.endpoint_https": "l’endpoint ha de ser una adreça https",
    "push.endpoint_ip": "l’endpoint no pot ser una adreça IP",
    "push.endpoint_service": "l’endpoint no és d’un servei de push admès",
    "push.keys_invalid": "les claus de la subscripció no són vàlides",
    # Permisos
    "forbidden.definir_espai": "només el responsable pot definir espais",
    "forbidden.convidar_coordinador": "només el responsable pot convidar coordinadors",
    "forbidden.veure_coordinadors": "només el responsable pot veure els coordinadors",
    "forbidden.canviar_paleta": "només el responsable pot canviar els colors de l’entitat",
    "forbidden.canviar_idioma": "només el responsable pot canviar l’idioma de l’entitat",
    "forbidden.crear_reserva": (
        "el responsable no crea reserves; reprograma o anul·la les dels coordinadors"
    ),
    "forbidden.veure_reserves": "cal un rol de l’entitat per veure les reserves",
    "forbidden.veure_analisi": "només el responsable pot veure l’anàlisi d’ús",
    "forbidden.anular_amb_avis": (
        "només el responsable pot anul·lar una reserva amb avís al coordinador"
    ),
    "forbidden.anular_propia": "només el coordinador pot anul·lar la seva reserva",
    "forbidden.anular_propia.alie": "només pots anul·lar les teves reserves",
    "forbidden.registrar_assistencia": "no pots indicar les persones previstes d’aquesta reserva",
    "forbidden.registrar_assistencia.alie": (
        "només qui ha fet la reserva pot indicar-ne les persones previstes"
    ),
    "forbidden.reprogramar": "no pots reprogramar aquesta reserva",
    "forbidden.reprogramar.alie": "no pots reprogramar aquesta reserva",
    "forbidden.llegir_avisos": "només el coordinador pot llegir els avisos",
    "forbidden.veure_avisos_enviats": "només el responsable pot veure els avisos enviats",
    "forbidden.gestionar_push": "només el coordinador pot gestionar les notificacions del dispositiu",
    "forbidden.reserva_gestionada": (
        "el responsable ha modificat aquesta reserva i només ell la pot tornar a canviar"
    ),
    # Correu: invitació
    "mail.invitation.subject": "Invitació a {entity}",
    "mail.invitation.body": (
        "{entity} et convida a Espais com a coordinador. "
        "Obre aquest enllaç per crear el compte. Caduca al cap de 14 dies.\n{url}"
    ),
    # Correu: verificació
    "mail.verification.subject": "Verifica el correu d’Espais",
    "mail.verification.body": (
        "Has registrat una entitat a Espais. "
        "Obre aquest enllaç per verificar el correu i activar el compte. "
        "Caduca al cap de 24 hores.\n"
        "{url}\n"
        "Si no ho has demanat tu, ignora aquest missatge."
    ),
    # Correu: recuperació
    "mail.reset.subject": "Recupera l’accés a Espais",
    "mail.reset.body": (
        "Has demanat una contrasenya nova a Espais. "
        "Obre aquest enllaç per triar-la. Caduca al cap d’una hora.\n"
        "{url}\n"
        "Si no ho has demanat tu, ignora aquest missatge."
    ),
    # Avisos (correu i notificació al dispositiu)
    "notice.mail.rescheduled.subject": "Reserva reprogramada: {space}",
    "notice.mail.rescheduled.body": (
        "{entity}: s’ha canviat l’horari de {space} ({interval}). Ho ha fet {responsible}."
    ),
    "notice.mail.cancelled.subject": "Reserva anul·lada: {space}",
    "notice.mail.cancelled.body": (
        "{entity}: s’ha anul·lat la reserva de {space} ({interval}). Ho ha fet {responsible}."
    ),
    "notice.mail.reason": " Motiu: {reason}.",
    "notice.mail.open": " Obre Espais per veure l’avís.",
    "notice.push.rescheduled.title": "Reserva modificada: {space}",
    "notice.push.cancelled.title": "Reserva anul·lada: {space}",
    "notice.push.before": "Abans: {interval}.",
    "notice.push.after": "Ara: {interval}.",
    "notice.push.changed": "Ha canviat {changes}.",
    "notice.push.original": "Horari original: {interval}.",
    "notice.push.cancelled_body": "La reserva ha estat anul·lada.",
    "notice.push.reason": "Motiu: {reason}.",
    "notice.change.date": "el dia",
    "notice.change.start_time": "l’hora d’inici",
    "notice.change.end_time": "l’hora de fi",
    "notice.list.and": " i ",
    # Dates
    "date.weekdays": "dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge",
    "date.months": "gener|febrer|març|abril|maig|juny|juliol|agost|setembre|octubre|novembre|desembre",
    "date.pattern": "{weekday} {day} {de}{month}, {start}–{end}",
    "date.de": "de ",
    "date.de_elided": "d’",
    "date.elided_months": "abril|agost|octubre",
}
