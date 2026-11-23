"""Missatges del backend en castellà. Traducció del català (ADR 0028)."""

from __future__ import annotations

MISSATGES: dict[str, str] = {
    # Sesión e inicio de sesión
    "session.login_required": "hay que iniciar sesión",
    "session.invalid": "sesión no válida",
    "login.bad_credentials": "correo o contraseña incorrectos",
    "login.email_not_verified": "Verifica el correo antes de iniciar sesión.",
    "login.connection": "La conexión de verificación no es válida. Vuelve a iniciar el proceso.",
    "login.code_wrong": "El código no es correcto.",
    "login.limit.cooldown": (
        "Ya hemos enviado un código a esta ventana. Espera unos segundos para pedir otro."
    ),
    "login.limit.channel": "Demasiados códigos en esta ventana. Vuelve a intentarlo más tarde.",
    "login.limit.ip": "Demasiados códigos solicitados. Vuelve a intentarlo más tarde.",
    "login.closed.expired": "El código ha caducado. Vuelve a iniciar el proceso.",
    "login.closed.reused": "Este código ya se ha utilizado. Vuelve a iniciar el proceso.",
    "login.closed.locked": "Has agotado los intentos. Vuelve a iniciar el proceso.",
    "login.closed.superseded": "Este código ya no es válido. Vuelve a iniciar el proceso.",
    "login.closed.disconnected": "Se ha cortado la conexión. Vuelve a iniciar el proceso.",
    "login.closed.channel": (
        "La verificación no corresponde a esta conexión. Vuelve a iniciar el proceso."
    ),
    # Alta, verificación y recuperación
    "register.not_completed": (
        "No se ha podido completar el registro. Revisa los datos o inicia sesión."
    ),
    "register.sent": (
        "Te hemos enviado un correo para verificar la dirección. "
        "Abre el enlace para activar la cuenta. Caduca a las 24 horas."
    ),
    "register.no_mail": (
        "La cuenta se ha creado, pero no hemos podido enviar el correo de verificación. "
        "Solicita otro."
    ),
    "register.resend": (
        "Si este correo tiene un registro pendiente de verificar, recibirás un enlace. "
        "Caduca a las 24 horas."
    ),
    "register.verified": "El correo se ha verificado y la entidad ya está activa. Ya puedes iniciar sesión.",
    "link.invalid": "Este enlace no es válido o ha caducado. Solicita uno nuevo.",
    "recovery.requested": (
        "Si este correo tiene una cuenta, recibirás un enlace para elegir una contraseña nueva. "
        "Caduca a la hora."
    ),
    "recovery.done": "La contraseña se ha actualizado correctamente. Ya puedes iniciar sesión.",
    "registration.entity_name_required": "el nombre de la entidad es obligatorio",
    "registration.responsible_name_required": "el nombre del responsable es obligatorio",
    "registration.coordinator_name_required": "el nombre del coordinador es obligatorio",
    "registration.email_required": "el correo es obligatorio",
    "registration.password_short": "la contraseña es demasiado corta",
    "registration.password_long": "la contraseña es demasiado larga",
    "registration.locale_invalid": "este idioma no es válido",
    # Invitaciones
    "invitation.email_registered": "este correo ya está registrado",
    "invitation.not_found": "esta invitación no existe",
    "invitation.expired": "esta invitación ha caducado",
    "invitation.accepted": "esta invitación ya se ha aceptado",
    "invitation.entity_inactive": "La entidad todavía no está activa.",
    # Entidad
    "palette.invalid": "esta paleta no es válida",
    "locale.invalid": "este idioma no es válido",
    # Espacios
    "space.not_found": "este espacio no existe en la entidad",
    "space.name_duplicate": "este nombre de espacio ya existe en la entidad",
    "space.name_required": "el nombre del espacio es obligatorio",
    "space.capacity_invalid": "el aforo debe ser un entero positivo",
    "space.min_invalid": "el aforo mínimo debe ser un entero igual o superior a cero",
    "space.windows_required": "hace falta al menos una franja de disponibilidad",
    "space.weekday_invalid": "el día de la semana no es válido",
    "space.window_order": "la hora de inicio debe ser anterior a la de fin",
    "space.window_overlap": "las franjas del mismo día no pueden solaparse",
    # Reservas
    "reservation.not_found": "esta reserva no existe en la entidad",
    "reservation.overlap": "este intervalo ya está ocupado",
    "reservation.time_order": "la hora de inicio debe ser anterior a la de fin",
    "reservation.space_inactive": "este espacio no está activo",
    "reservation.outside_hours": "el intervalo queda fuera del horario del espacio",
    "reservation.already_cancelled": "esta reserva ya está anulada",
    "reservation.cancelled_no_reschedule": "no se puede reprogramar una reserva anulada",
    "attendance.cancelled": "no se pueden indicar las personas previstas de una reserva anulada",
    "attendance.invalid": "las personas previstas deben ser un entero ≥ 0",
    # Avisos y notificaciones en el dispositivo
    "notice.not_found": "este aviso no existe",
    "notice.not_read": "solo se pueden archivar avisos ya leídos",
    "push.disabled": "las notificaciones del dispositivo no están activadas",
    "push.endpoint_invalid": "el endpoint de la suscripción no es válido",
    "push.endpoint_https": "el endpoint debe ser una dirección https",
    "push.endpoint_ip": "el endpoint no puede ser una dirección IP",
    "push.endpoint_service": "el endpoint no es de un servicio de push admitido",
    "push.keys_invalid": "las claves de la suscripción no son válidas",
    # Permisos
    "forbidden.definir_espai": "solo el responsable puede definir espacios",
    "forbidden.convidar_coordinador": "solo el responsable puede invitar a coordinadores",
    "forbidden.veure_coordinadors": "solo el responsable puede ver los coordinadores",
    "forbidden.canviar_paleta": "solo el responsable puede cambiar los colores de la entidad",
    "forbidden.canviar_idioma": "solo el responsable puede cambiar el idioma de la entidad",
    "forbidden.crear_reserva": (
        "el responsable no crea reservas; reprograma o anula las de los coordinadores"
    ),
    "forbidden.veure_reserves": "hace falta un rol de la entidad para ver las reservas",
    "forbidden.veure_analisi": "solo el responsable puede ver el análisis de uso",
    "forbidden.anular_amb_avis": (
        "solo el responsable puede anular una reserva con aviso al coordinador"
    ),
    "forbidden.anular_propia": "solo el coordinador puede anular su reserva",
    "forbidden.anular_propia.alie": "solo puedes anular tus reservas",
    "forbidden.registrar_assistencia": "no puedes indicar las personas previstas de esta reserva",
    "forbidden.registrar_assistencia.alie": (
        "solo quien ha hecho la reserva puede indicar las personas previstas"
    ),
    "forbidden.reprogramar": "no puedes reprogramar esta reserva",
    "forbidden.reprogramar.alie": "no puedes reprogramar esta reserva",
    "forbidden.llegir_avisos": "solo el coordinador puede leer los avisos",
    "forbidden.veure_avisos_enviats": "solo el responsable puede ver los avisos enviados",
    "forbidden.gestionar_push": (
        "solo el coordinador puede gestionar las notificaciones del dispositivo"
    ),
    "forbidden.reserva_gestionada": (
        "el responsable ha modificado esta reserva y solo él puede volver a cambiarla"
    ),
    # Correo: invitación
    "mail.invitation.subject": "Invitación a {entity}",
    "mail.invitation.body": (
        "{entity} te invita a Espais como coordinador. "
        "Abre este enlace para crear la cuenta. Caduca a los 14 días.\n{url}"
    ),
    # Correo: verificación
    "mail.verification.subject": "Verifica el correo de Espais",
    "mail.verification.body": (
        "Has registrado una entidad en Espais. "
        "Abre este enlace para verificar el correo y activar la cuenta. "
        "Caduca a las 24 horas.\n"
        "{url}\n"
        "Si no lo has pedido tú, ignora este mensaje."
    ),
    # Correo: recuperación
    "mail.reset.subject": "Recupera el acceso a Espais",
    "mail.reset.body": (
        "Has pedido una contraseña nueva en Espais. "
        "Abre este enlace para elegirla. Caduca a la hora.\n"
        "{url}\n"
        "Si no lo has pedido tú, ignora este mensaje."
    ),
    # Avisos (correo y notificación en el dispositivo)
    "notice.mail.rescheduled.subject": "Reserva reprogramada: {space}",
    "notice.mail.rescheduled.body": (
        "{entity}: se ha cambiado el horario de {space} ({interval}). Lo ha hecho {responsible}."
    ),
    "notice.mail.cancelled.subject": "Reserva anulada: {space}",
    "notice.mail.cancelled.body": (
        "{entity}: se ha anulado la reserva de {space} ({interval}). Lo ha hecho {responsible}."
    ),
    "notice.mail.reason": " Motivo: {reason}.",
    "notice.mail.open": " Abre Espais para ver el aviso.",
    "notice.push.rescheduled.title": "Reserva modificada: {space}",
    "notice.push.cancelled.title": "Reserva anulada: {space}",
    "notice.push.before": "Antes: {interval}.",
    "notice.push.after": "Ahora: {interval}.",
    "notice.push.changed": "Ha cambiado {changes}.",
    "notice.push.original": "Horario original: {interval}.",
    "notice.push.cancelled_body": "La reserva ha sido anulada.",
    "notice.push.reason": "Motivo: {reason}.",
    "notice.change.date": "el día",
    "notice.change.start_time": "la hora de inicio",
    "notice.change.end_time": "la hora de fin",
    "notice.list.and": " y ",
    # Fechas
    "date.weekdays": "lunes|martes|miércoles|jueves|viernes|sábado|domingo",
    "date.months": (
        "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre"
    ),
    "date.pattern": "{weekday} {day} {de}{month}, {start}–{end}",
    "date.de": "de ",
    "date.de_elided": "de ",
    "date.elided_months": "",
}
