import { definirMissatges } from "../definir";

/** Pantalla d’inici pública (landing) i reintent de sessió. */
export default definirMissatges({
  ca: {
    "inici.sessioNoVerificada": "No s’ha pogut verificar la sessió",
    "inici.sessioNoVerificadaText": "El tauler no es mostra fins que el servidor confirma l’accés.",
    "inici.reintenta": "Torna-ho a provar",

    "landing.heroTitol": "Qui té la sala, a quina hora, qui vindrà?",
    "landing.heroText":
      "Gestionar un col·lectiu és molt més que tenir un grup de xat. Amb Espais teniu una app interna per organitzar els vostres espais, consultar horaris i seguir l’aforament de manera fàcil i clara.",
    "landing.reprenFons": "Reprèn el fons",
    "landing.aturaFons": "Atura el fons",

    "landing.rolsTitol": "Dues feines, una entitat",
    "landing.rolsText":
      "El primer compte és el responsable. Els coordinadors entren per invitació. El rol no es tria en iniciar sessió.",
    "landing.rolResponsable.titol": "Responsable",
    "landing.rolResponsable.text":
      "Crea els espais, convida els coordinadors i tria l’idioma i els colors de l’entitat. Veu totes les reserves. No en crea. Si en mou o n’anul·la una, el coordinador rep l’avís. A Estadístiques veu si un espai s’omple o queda buit.",
    "landing.rolCoordinador.titol": "Coordinador",
    "landing.rolCoordinador.text":
      "Reserva des del telèfon o l’ordinador, dins l’horari de l’espai. Pot dir quantes persones hi ha previstes. Rep l’avís a l’app, per correu i, si ho activa, al navegador. No veu les estadístiques ni els espais de cap altra entitat.",

    "landing.comFunciona": "Com funciona",
    "landing.comFuncionaText":
      "El responsable prepara els espais. El coordinador reserva. Si la reserva es mou, el coordinador ho sap. Les estadístiques diuen si l’espai s’omple.",
    "landing.pas1.titol": "Defineix els espais",
    "landing.pas1.text":
      "El responsable posa nom, aforament i els dies que es pot reservar. Cada entitat anomena les sales com vulgui.",
    "landing.pas1.alt": "Llista d’espais de l’entitat a Espais",
    "landing.pas2.titol": "Reserva al calendari",
    "landing.pas2.text":
      "El coordinador reserva des del telèfon o l’ordinador. L’app evita solapaments. Pots indicar quantes persones hi ha previstes; si passen de l’aforament, avisa i igualment es pot desar.",
    "landing.pas2.alt": "Calendari de reserves a Espais",
    "landing.pas3.titol": "Governa i avisa",
    "landing.pas3.text":
      "Si el responsable reprograma o anul·la, el coordinador rep un avís a l’app, per correu i, si ho ha activat, una notificació del navegador.",
    "landing.pas3.alt": "Safata d’avisos del coordinador a Espais",
    "landing.pas4.titol": "Mira les estadístiques de cada espai",
    "landing.pas4.text":
      "El responsable veu l’ocupació i les reserves per sala. Serveix per saber si un espai es fa servir o queda buit.",
    "landing.pas4.alt": "Pantalla d’estadístiques del responsable a Espais",
    "landing.pas4.pendent":
      "Captura de l’app actual en preparació. Mentrestant, les estadístiques mostren l’ocupació i les reserves del període al tauler del responsable.",

    "landing.tambeTitol": "Què més convé saber",
    "landing.tambe.idioma":
      "L’idioma és de l’entitat: català, castellà o anglès. El tria el responsable i el veu tothom qui hi entra.",
    "landing.tambe.gratuit": "L’ús és gratuït. No hi ha preu per reserva.",
    "landing.tambe.public":
      "Un acte pot ser obert al públic. Qui reserva és qui té rol a l’entitat.",
    "landing.tambe.previstes":
      "Les persones previstes són una estimació. Espais no compta qui ha vingut.",

    "landing.tancaTitol": "Comença per l’entitat",
    "landing.tancaText":
      "El registre crea el compte del responsable. Després es verifiquen el correu i, en entrar, un codi a la mateixa finestra.",
    "landing.tutorial": "Obre el tutorial",
    "landing.exemple.salaGran": "Sala gran",
    "landing.exemple.salaAssaig": "Sala d’assaig",
    "landing.exemple.taller": "Taller",
  },
  es: {
    "inici.sessioNoVerificada": "No se ha podido verificar la sesión",
    "inici.sessioNoVerificadaText": "El panel no se muestra hasta que el servidor confirma el acceso.",
    "inici.reintenta": "Vuelve a intentarlo",

    "landing.heroTitol": "¿Quién tiene la sala, a qué hora, quién vendrá?",
    "landing.heroText":
      "Gestionar un colectivo es mucho más que tener un grupo de chat. Con Espais tenéis una app interna para organizar vuestros espacios, consultar horarios y seguir el aforo de forma fácil y clara.",
    "landing.reprenFons": "Reanudar el fondo",
    "landing.aturaFons": "Detener el fondo",

    "landing.rolsTitol": "Dos tareas, una entidad",
    "landing.rolsText":
      "La primera cuenta es la del responsable. Los coordinadores entran por invitación. El rol no se elige al iniciar sesión.",
    "landing.rolResponsable.titol": "Responsable",
    "landing.rolResponsable.text":
      "Crea los espacios, invita a los coordinadores y elige el idioma y los colores de la entidad. Ve todas las reservas. No las crea. Si mueve o anula una, el coordinador recibe el aviso. En Estadísticas ve si un espacio se llena o se queda vacío.",
    "landing.rolCoordinador.titol": "Coordinador",
    "landing.rolCoordinador.text":
      "Reserva desde el teléfono o el ordenador, dentro del horario del espacio. Puede indicar cuántas personas están previstas. Recibe el aviso en la app, por correo y, si lo activa, en el navegador. No ve las estadísticas ni los espacios de ninguna otra entidad.",

    "landing.comFunciona": "Cómo funciona",
    "landing.comFuncionaText":
      "El responsable prepara los espacios. El coordinador reserva. Si la reserva se mueve, el coordinador lo sabe. Las estadísticas dicen si el espacio se llena.",
    "landing.pas1.titol": "Define los espacios",
    "landing.pas1.text":
      "El responsable pone nombre, aforo y los días en que se puede reservar. Cada entidad llama a las salas como quiera.",
    "landing.pas1.alt": "Lista de espacios de la entidad en Espais",
    "landing.pas2.titol": "Reserva en el calendario",
    "landing.pas2.text":
      "El coordinador reserva desde el teléfono o el ordenador. La app evita solapamientos. Puedes indicar cuántas personas están previstas; si superan el aforo, avisa y aun así se puede guardar.",
    "landing.pas2.alt": "Calendario de reservas en Espais",
    "landing.pas3.titol": "Gobierna y avisa",
    "landing.pas3.text":
      "Si el responsable reprograma o anula, el coordinador recibe un aviso en la app, por correo y, si lo ha activado, una notificación del navegador.",
    "landing.pas3.alt": "Bandeja de avisos del coordinador en Espais",
    "landing.pas4.titol": "Mira las estadísticas de cada espacio",
    "landing.pas4.text":
      "El responsable ve la ocupación y las reservas por sala. Sirve para saber si un espacio se usa o se queda vacío.",
    "landing.pas4.alt": "Pantalla de estadísticas del responsable en Espais",
    "landing.pas4.pendent":
      "Captura de la app actual en preparación. Mientras tanto, las estadísticas muestran la ocupación y las reservas del periodo en el panel del responsable.",

    "landing.tambeTitol": "Qué más conviene saber",
    "landing.tambe.idioma":
      "El idioma es de la entidad: catalán, castellano o inglés. Lo elige el responsable y lo ve quien entra.",
    "landing.tambe.gratuit": "El uso es gratuito. No hay precio por reserva.",
    "landing.tambe.public":
      "Un acto puede ser abierto al público. Quien reserva es quien tiene un rol en la entidad.",
    "landing.tambe.previstes":
      "Las personas previstas son una estimación. Espais no cuenta quién ha venido.",

    "landing.tancaTitol": "Empieza por la entidad",
    "landing.tancaText":
      "El registro crea la cuenta del responsable. Después se verifican el correo y, al entrar, un código en la misma ventana.",
    "landing.tutorial": "Abre el tutorial",
    "landing.exemple.salaGran": "Sala grande",
    "landing.exemple.salaAssaig": "Sala de ensayo",
    "landing.exemple.taller": "Taller",
  },
  en: {
    "inici.sessioNoVerificada": "Could not verify the session",
    "inici.sessioNoVerificadaText": "The dashboard is not shown until the server confirms your access.",
    "inici.reintenta": "Try again",

    "landing.heroTitol": "Who has the room, at what time, who is coming?",
    "landing.heroText":
      "Running a group is much more than having a chat group. With Espais you get an internal app to organise your spaces, check schedules and keep track of capacity, simply and clearly.",
    "landing.reprenFons": "Resume the background",
    "landing.aturaFons": "Pause the background",

    "landing.rolsTitol": "Two jobs, one organisation",
    "landing.rolsText":
      "The first account is the manager. Coordinators join by invitation. The role is not chosen at sign-in.",
    "landing.rolResponsable.titol": "Manager",
    "landing.rolResponsable.text":
      "Creates the spaces, invites coordinators and chooses the organisation’s language and colours. Sees every booking. Does not create them. If a booking is moved or cancelled, the coordinator is notified. Statistics show whether a space is used or sits empty.",
    "landing.rolCoordinador.titol": "Coordinator",
    "landing.rolCoordinador.text":
      "Books from a phone or a computer, inside the space’s hours. Can say how many people are expected. Gets the notice in the app, by email and, if they turn it on, in the browser. Does not see statistics, or any other organisation’s spaces.",

    "landing.comFunciona": "How it works",
    "landing.comFuncionaText":
      "The manager sets up the spaces. The coordinator books. If a booking moves, the coordinator hears about it. Statistics show whether the space is used.",
    "landing.pas1.titol": "Define your spaces",
    "landing.pas1.text":
      "The manager sets a name, capacity and the days on which booking is possible. Each organisation names its rooms as it likes.",
    "landing.pas1.alt": "List of the organisation’s spaces in Espais",
    "landing.pas2.titol": "Book on the calendar",
    "landing.pas2.text":
      "The coordinator books from a phone or a computer. The app prevents overlaps. You can say how many people are expected; if that exceeds the capacity it warns you, and you can still save.",
    "landing.pas2.alt": "Booking calendar in Espais",
    "landing.pas3.titol": "Stay in charge and notify",
    "landing.pas3.text":
      "If the manager reschedules or cancels, the coordinator gets a notice in the app, by email and, if they have turned it on, a browser notification.",
    "landing.pas3.alt": "The coordinator’s notice inbox in Espais",
    "landing.pas4.titol": "See the statistics for each space",
    "landing.pas4.text":
      "The manager sees occupancy and bookings per room. It shows whether a space is used or sits empty.",
    "landing.pas4.alt": "The manager’s statistics screen in Espais",
    "landing.pas4.pendent":
      "A screenshot of the current app is on the way. Until then, statistics show occupancy and bookings for the period on the manager’s dashboard.",

    "landing.tambeTitol": "What else is worth knowing",
    "landing.tambe.idioma":
      "The language belongs to the organisation: Catalan, Spanish or English. The manager chooses it, and everyone in that organisation sees it.",
    "landing.tambe.gratuit": "It is free to use. There is no price on a booking.",
    "landing.tambe.public":
      "An event can be open to the public. The person who books has a role in the organisation.",
    "landing.tambe.previstes":
      "Expected people is an estimate. Espais does not count who came.",

    "landing.tancaTitol": "Start with the organisation",
    "landing.tancaText":
      "Sign-up creates the manager’s account. You then verify the email and, when you sign in, a code in that same window.",
    "landing.tutorial": "Open the tutorial",
    "landing.exemple.salaGran": "Large room",
    "landing.exemple.salaAssaig": "Rehearsal room",
    "landing.exemple.taller": "Workshop",
  },
});