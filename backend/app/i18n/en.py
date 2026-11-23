"""Missatges del backend en anglès. Traducció del català (ADR 0028)."""

from __future__ import annotations

MISSATGES: dict[str, str] = {
    # Session and sign-in
    "session.login_required": "you need to sign in",
    "session.invalid": "invalid session",
    "login.bad_credentials": "incorrect email or password",
    "login.email_not_verified": "Verify your email before signing in.",
    "login.connection": "The verification connection is not valid. Start the process again.",
    "login.code_wrong": "The code is not correct.",
    "login.limit.cooldown": (
        "We have already sent a code to this window. Wait a few seconds before asking for another."
    ),
    "login.limit.channel": "Too many codes in this window. Try again later.",
    "login.limit.ip": "Too many codes requested. Try again later.",
    "login.closed.expired": "The code has expired. Start the process again.",
    "login.closed.reused": "This code has already been used. Start the process again.",
    "login.closed.locked": "You have run out of attempts. Start the process again.",
    "login.closed.superseded": "This code is no longer valid. Start the process again.",
    "login.closed.disconnected": "The connection was lost. Start the process again.",
    "login.closed.channel": "The verification does not belong to this connection. Start the process again.",
    # Registration, verification and recovery
    "register.not_completed": "We could not complete the registration. Check the details or sign in.",
    "register.sent": (
        "We have sent you an email to verify the address. "
        "Open the link to activate the account. It expires after 24 hours."
    ),
    "register.no_mail": (
        "The account has been created, but we could not send the verification email. "
        "Request another one."
    ),
    "register.resend": (
        "If this email has a registration pending verification, you will receive a link. "
        "It expires after 24 hours."
    ),
    "register.verified": "The email has been verified and the organisation is now active. You can now sign in.",
    "link.invalid": "This link is not valid or has expired. Request a new one.",
    "recovery.requested": (
        "If this email has an account, you will receive a link to choose a new password. "
        "It expires after one hour."
    ),
    "recovery.done": "The password has been updated. You can now sign in.",
    "registration.entity_name_required": "the organisation name is required",
    "registration.responsible_name_required": "the manager name is required",
    "registration.coordinator_name_required": "the coordinator name is required",
    "registration.email_required": "the email is required",
    "registration.password_short": "the password is too short",
    "registration.password_long": "the password is too long",
    "registration.locale_invalid": "this language is not valid",
    # Invitations
    "invitation.email_registered": "this email is already registered",
    "invitation.not_found": "this invitation does not exist",
    "invitation.expired": "this invitation has expired",
    "invitation.accepted": "this invitation has already been accepted",
    "invitation.entity_inactive": "The organisation is not active yet.",
    # Organisation
    "palette.invalid": "this palette is not valid",
    "locale.invalid": "this language is not valid",
    # Spaces
    "space.not_found": "this space does not exist in the organisation",
    "space.name_duplicate": "this space name already exists in the organisation",
    "space.name_required": "the space name is required",
    "space.capacity_invalid": "the capacity must be a positive integer",
    "space.min_invalid": "the minimum capacity must be an integer equal to or greater than zero",
    "space.windows_required": "at least one availability window is required",
    "space.weekday_invalid": "the day of the week is not valid",
    "space.window_order": "the start time must be earlier than the end time",
    "space.window_overlap": "windows on the same day cannot overlap",
    # Bookings
    "reservation.not_found": "this booking does not exist in the organisation",
    "reservation.overlap": "this time slot is already taken",
    "reservation.time_order": "the start time must be earlier than the end time",
    "reservation.space_inactive": "this space is not active",
    "reservation.outside_hours": "the time slot is outside the space’s opening hours",
    "reservation.already_cancelled": "this booking has already been cancelled",
    "reservation.cancelled_no_reschedule": "a cancelled booking cannot be rescheduled",
    "attendance.cancelled": "expected people cannot be set for a cancelled booking",
    "attendance.invalid": "expected people must be an integer ≥ 0",
    # Notices and device notifications
    "notice.not_found": "this notice does not exist",
    "notice.not_read": "only notices that have already been read can be archived",
    "push.disabled": "device notifications are not enabled",
    "push.endpoint_invalid": "the subscription endpoint is not valid",
    "push.endpoint_https": "the endpoint must be an https address",
    "push.endpoint_ip": "the endpoint cannot be an IP address",
    "push.endpoint_service": "the endpoint does not belong to a supported push service",
    "push.keys_invalid": "the subscription keys are not valid",
    # Permissions
    "forbidden.definir_espai": "only the manager can define spaces",
    "forbidden.convidar_coordinador": "only the manager can invite coordinators",
    "forbidden.veure_coordinadors": "only the manager can see the coordinators",
    "forbidden.canviar_paleta": "only the manager can change the organisation’s colours",
    "forbidden.canviar_idioma": "only the manager can change the organisation’s language",
    "forbidden.crear_reserva": (
        "the manager does not create bookings; they reschedule or cancel the coordinators’ bookings"
    ),
    "forbidden.veure_reserves": "an organisation role is needed to see the bookings",
    "forbidden.veure_analisi": "only the manager can see the usage analysis",
    "forbidden.anular_amb_avis": (
        "only the manager can cancel a booking with a notice to the coordinator"
    ),
    "forbidden.anular_propia": "only the coordinator can cancel their own booking",
    "forbidden.anular_propia.alie": "you can only cancel your own bookings",
    "forbidden.registrar_assistencia": "you cannot set the expected people for this booking",
    "forbidden.registrar_assistencia.alie": (
        "only the person who made the booking can set the expected people"
    ),
    "forbidden.reprogramar": "you cannot reschedule this booking",
    "forbidden.reprogramar.alie": "you cannot reschedule this booking",
    "forbidden.llegir_avisos": "only the coordinator can read the notices",
    "forbidden.veure_avisos_enviats": "only the manager can see the notices sent",
    "forbidden.gestionar_push": "only the coordinator can manage device notifications",
    "forbidden.reserva_gestionada": (
        "the manager has changed this booking and only they can change it again"
    ),
    # Email: invitation
    "mail.invitation.subject": "Invitation to {entity}",
    "mail.invitation.body": (
        "{entity} invites you to Espais as a coordinator. "
        "Open this link to create your account. It expires after 14 days.\n{url}"
    ),
    # Email: verification
    "mail.verification.subject": "Verify your Espais email",
    "mail.verification.body": (
        "You have registered an organisation on Espais. "
        "Open this link to verify your email and activate the account. "
        "It expires after 24 hours.\n"
        "{url}\n"
        "If you did not request this, ignore this message."
    ),
    # Email: recovery
    "mail.reset.subject": "Recover your access to Espais",
    "mail.reset.body": (
        "You have asked for a new password on Espais. "
        "Open this link to choose it. It expires after one hour.\n"
        "{url}\n"
        "If you did not request this, ignore this message."
    ),
    # Notices (email and device notification)
    "notice.mail.rescheduled.subject": "Booking rescheduled: {space}",
    "notice.mail.rescheduled.body": (
        "{entity}: the time of {space} has been changed ({interval}). Done by {responsible}."
    ),
    "notice.mail.cancelled.subject": "Booking cancelled: {space}",
    "notice.mail.cancelled.body": (
        "{entity}: the booking for {space} has been cancelled ({interval}). Done by {responsible}."
    ),
    "notice.mail.reason": " Reason: {reason}.",
    "notice.mail.open": " Open Espais to see the notice.",
    "notice.push.rescheduled.title": "Booking changed: {space}",
    "notice.push.cancelled.title": "Booking cancelled: {space}",
    "notice.push.before": "Before: {interval}.",
    "notice.push.after": "Now: {interval}.",
    "notice.push.changed": "The {changes} changed.",
    "notice.push.original": "Original time: {interval}.",
    "notice.push.cancelled_body": "The booking has been cancelled.",
    "notice.push.reason": "Reason: {reason}.",
    "notice.change.date": "date",
    "notice.change.start_time": "start time",
    "notice.change.end_time": "end time",
    "notice.list.and": " and ",
    # Dates
    "date.weekdays": "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday",
    "date.months": "January|February|March|April|May|June|July|August|September|October|November|December",
    "date.pattern": "{weekday} {day} {de}{month}, {start}–{end}",
    "date.de": "",
    "date.de_elided": "",
    "date.elided_months": "",
}
