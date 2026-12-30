// Cada pas correspon a una captura. Les indicacions segueixen l’ordre dels controls a zones.js.
const chapters = [
  ["calendari"],
  ["registre", "verifica", "sessio"],
  ["inici"],
  ["nou", "edita"],
  ["espais", "coordinador"],
  ["convida", "accepta"],
  ["disponibilitat", "llista"],
  ["reserva"],
  ["detall", "anulla", "canvi"],
  ["avisos", "lectura", "enviats"],
  ["estadistiques", "comparativa"],
  ["idioma", "colors", "fosc"]
];

const languages = {
  ca: {
    ui: {
      guide: "Guia interactiva", skip: "Ves al pas actual", language: "Idioma de la guia",
      contents: "Recorregut", progress: "Progrés", step: "Pas", of: "de",
      navigation: "Navegació per passos", back: "Anterior", next: "Següent", restart: "Torna a l’inici",
      explore: "Explora la pantalla", expand: "Amplia la captura", video: "Mira el vídeo",
      close: "Tanca", in: "Apropa", out: "Allunya", fit: "Ajusta a la pantalla",
      focus: "Mostra a la captura", screen: "Captura d’Espais", error: "No s’ha pogut carregar el recurs local."
    },
    sections: [
      "Què és Espais?", "Registre i accés", "Primers passos", "Espais i horaris",
      "Els dos rols", "Coordinadors", "Calendari", "Nova reserva",
      "Gestió de reserves", "Avisos", "Estadístiques", "Configuració"
    ],
    videos: {
      reserva: "El coordinador tria Aula Nord de 16 a 17 h. En veure l’avís d’aforament, revisa la previsió de 20 persones, la canvia a 14 i reserva.",
      avisos: "El coordinador obre l’avís de canvi, comprova l’horari nou i segueix «Veure la reserva» fins al calendari."
    },
    steps: {
      calendari: [
        "Un calendari compartit per a la teva entitat",
        "Espais és una eina interna i gratuïta per reservar espais sense solapaments. Seguirem el taller de música del Club Tramuntana.",
        ["On?", "Cada color identifica un espai. Al selector pots deixar-ne només un a la vista."],
        ["Qui?", "El responsable veu totes les reserves i pot filtrar-les per coordinador."],
        ["Quan?", "Compara els horaris a la graella o consulta les reserves en una llista."]
      ],
      registre: [
        "Registra l’entitat i el primer responsable",
        "A la portada, tria «Registra l’entitat». Si t’han convidat com a coordinador, ves directament a la secció 6.",
        ["L’entitat", "Escriu-ne el nom. La tipologia és opcional i la pots descriure amb paraules teves."],
        ["El teu compte", "Indica el nom, un correu que puguis consultar i una contrasenya de 8 caràcters com a mínim."],
        ["L’idioma", "Tria el que farà servir tota l’entitat i envia el formulari."]
      ],
      verifica: [
        "Activa el compte des del correu",
        "Obre l’enllaç de verificació que rebràs per correu. És d’un sol ús i caduca al cap de 24 hores.",
        ["Activa el compte", "Confirma el correu en aquesta pantalla. Si l’enllaç ha caducat, demana’n un de nou. L’activació no inicia la sessió."]
      ],
      sessio: [
        "Inicia sessió en dos passos",
        "L’accés és el mateix per als dos rols. Espais reconeix el teu compte i mostra les opcions que et corresponen.",
        ["Identifica’t", "Escriu el correu i la contrasenya i prem «Entrar»."],
        ["Continua a la mateixa finestra", "Introdueix el codi de sis xifres que hi apareix abans de dos minuts. No arriba per correu."],
        ["No recordes la contrasenya?", "Fes servir l’enllaç de recuperació i després torna a iniciar sessió."]
      ],
      inici: [
        "Prepara l’entitat per rebre reserves",
        "La primera vegada, el responsable veu la llista d’espais buida. Al mòbil, desplega el menú de l’entitat per trobar les opcions.",
        ["Defineix el primer espai", "Comença pel lloc que voldrà reservar el taller. No cal crear tots els espais alhora."],
        ["Convida coordinadors", "Ho pots fer més endavant. Cal un coordinador per crear la primera reserva."]
      ],
      nou: [
        "Defineix l’Aula Nord",
        "Des d’«Espais», el responsable crea cada espai amb un nom únic dins l’entitat.",
        ["Aforament i equipament", "Indica un aforament superior a zero. Aquí és de 18 persones. Pots afegir-hi l’equipament en text lliure."],
        ["Disponibilitat", "Marca els dies oberts i tria una hora d’inici i de fi per dia. L’horari és el d’Europe/Madrid."],
        ["Desar l’espai", "Comprova les franges abans de desar. Delimiten les hores en què es pot reservar."]
      ],
      edita: [
        "Canvia l’horari o desactiva un espai",
        "A la targeta de l’espai, tria «Editar». Pots revisar el nom, l’aforament i l’equipament.",
        ["Espai actiu", "Desmarca’l per impedir reserves noves. No s’esborra l’historial ni s’anul·len les reserves existents."],
        ["Horari setmanal", "Ajusta els dies i les hores i desa els canvis. Revisa a part les reserves que ja hi havia."]
      ],
      espais: [
        "El responsable organitza els espais",
        "Gestiona l’entitat, convida coordinadors i pot moure o anul·lar qualsevol reserva de l’entitat. No crea reserves.",
        ["Calendari", "Entra al calendari general des de la targeta d’un espai actiu."],
        ["Afegeix un espai", "Amplia la llista quan hi hagi més espais disponibles."],
        ["Editar", "Actualitza l’espai. Al costat hi tens l’accés a les seves estadístiques."]
      ],
      coordinador: [
        "El coordinador fa les reserves",
        "Pot reservar per a una activitat interna o oberta al públic. El públic no reserva directament a Espais.",
        ["Un menú diferent", "Tens accés a Espais, Calendari i Avisos. No pots convidar persones ni veure les estadístiques globals."],
        ["Reservar", "Tria una targeta per consultar la disponibilitat d’aquell espai. Només pots gestionar les teves reserves."]
      ],
      convida: [
        "Convida qui farà les reserves",
        "Com a responsable, obre «Convida coordinadors». Cada invitació dona accés com a coordinador, sense haver de triar permisos.",
        ["Correu del coordinador", "Fes servir una adreça que encara no tingui compte. Cada compte pertany a una sola entitat."],
        ["Crear invitació", "L’enllaç dura 14 dies. Si el correu no es pot enviar, copia l’enllaç i comparteix-lo en privat."]
      ],
      accepta: [
        "Entra amb una invitació",
        "Obre l’enllaç que t’ha fet arribar el responsable i comprova el nom de l’entitat i el correu.",
        ["Crea el teu compte", "Escriu el nom que veurà el responsable al calendari i tria una contrasenya."],
        ["Acceptar i entrar", "L’acceptació verifica el correu i obre la sessió de coordinador. No registris una altra entitat."]
      ],
      disponibilitat: [
        "Troba una franja lliure",
        "Com a coordinador, obre «Calendari». Amb tots els espais seleccionats només veus les teves reserves.",
        ["Tria Aula Nord", "«Teva» identifica una reserva pròpia. «Ocupat» indica que algú altre ja ha reservat la franja."],
        ["Graella o llista", "Canvia de vista per comparar franges o llegir les hores exactes."],
        ["Nova reserva", "Fes servir el botó o toca una franja lliure dins l’horari de l’espai."]
      ],
      llista: [
        "Consulta les reserves en una llista",
        "La llista és útil al mòbil. Cada fila indica l’espai, el dia, l’interval i si la reserva és teva.",
        ["Canvia de període", "Avança o retrocedeix sense perdre el filtre d’espai."],
        ["Obre", "Entra al detall d’una reserva teva. Les franges ocupades per altres coordinadors no es poden obrir."]
      ],
      reserva: [
        "Reserva l’Aula Nord per al taller",
        "A «Nova reserva», comprova l’espai i el dia. Al vídeo veuràs com es reserva una hora per a 14 persones.",
        ["Hora d’inici", "Tria les 16 h. Una reserva pot començar just quan se n’acaba una altra."],
        ["Durada", "Tria 1 h. Tota la franja ha d’estar lliure i dins l’horari."],
        ["Persones previstes", "És opcional. Si n’indiques 20 i l’aforament és de 18, veuràs un avís que no bloqueja la reserva."],
        ["Reserva", "Revisa el resum i confirma. Si algú s’ha avançat, tria una altra franja."]
      ],
      detall: [
        "Consulta o modifica la teva reserva",
        "Obre la reserva de 16 a 17 h al calendari. L’horari i les persones previstes es desen per separat.",
        ["Canvia l’horari", "Tria un dia i una hora lliures i confirma el canvi. També pots arrossegar la reserva a la graella. Es manté la durada."],
        ["Desa les persones previstes", "Actualitza l’estimació. No és un registre de qui ha vingut."],
        ["Anul·la", "Obre la confirmació si ja no necessites l’espai."]
      ],
      anulla: [
        "Comprova abans d’anul·lar",
        "Comprova l’espai, la data i l’hora. L’anul·lació és definitiva.",
        ["És la reserva correcta?", "Si la vols conservar, prem «Enrere». Ho farem així per continuar l’exemple."],
        ["Anul·la", "Si confirmes, la franja queda lliure i es manté l’historial. Per recuperar-la, cal una reserva nova."]
      ],
      canvi: [
        "Quan el responsable canvia l’hora",
        "Ara veiem la mateixa reserva des del compte del responsable. El taller passa de les 16 a les 17 h.",
        ["Nou horari", "El responsable pot triar una altra franja lliure o anul·lar la reserva. En tots dos casos s’avisa el coordinador."],
        ["Canvia l’horari", "Després del canvi, el coordinador ja no pot moure ni anul·lar aquesta reserva. Encara pot ajustar les persones previstes."]
      ],
      avisos: [
        "Assabenta’t dels canvis",
        "A «Avisos», el coordinador rep els canvis d’horari i les anul·lacions que fa el responsable.",
        ["Obre l’avís", "Compara l’horari original amb el nou. En obrir-lo dins d’Espais queda marcat com a llegit."],
        ["Veure la reserva", "Ves al calendari i avisa el grup del canvi. Les reserves anul·lades ja no hi apareixen."]
      ],
      lectura: [
        "Gestiona els avisos llegits",
        "Si el servei està configurat, també pots rebre correus. A «Avisos» pots activar o desactivar les notificacions del navegador si estan disponibles.",
        ["Arxiva", "Només pots arxivar avisos llegits. Surten de la safata i s’eliminen al cap de tres setmanes."],
        ["Veure la reserva", "Comprova el nou horari abans d’arxivar l’avís. Rebre una notificació al dispositiu no compta com a lectura."]
      ],
      enviats: [
        "Comprova si han llegit el canvi",
        "El responsable pot consultar «Avisos enviats» fins i tot quan la reserva s’ha anul·lat.",
        ["Enviament i lectura", "L’avís de l’Aula Nord ja consta com a llegit. El de l’anul·lació de l’Estudi Blau encara està pendent de lectura."]
      ],
      estadistiques: [
        "Interpreta l’ocupació del mes",
        "Només el responsable veu «Estadístiques». Mesura l’ús del temps disponible, no les persones que han participat.",
        ["Mes", "Tria el període. Deixa «Mostra d’exemple» desactivat per veure les dades de l’entitat."],
        ["Ocupació global", "95 hores reservades de 837 disponibles equivalen a un 11,4 %. Les anul·lades no hi sumen hores."],
        ["Reserves per espai", "Aula Nord té 34 de les 67 reserves confirmades: un 51 % de les reserves, no de les hores."]
      ],
      comparativa: [
        "Compara els espais i consulta el detall",
        "Desplaça’t avall a «Estadístiques» per entendre d’on surten les xifres.",
        ["Ocupació per espai", "Aula Nord té 48 hores reservades de 279 disponibles: un 17,2 %. Cada espai té el seu propi horari."],
        ["Reserves del període", "Consulta per ordre de data l’horari, l’espai, el coordinador i l’estat de cada reserva."]
      ],
      idioma: [
        "Tria l’idioma de l’entitat",
        "El responsable pot canviar-lo a «Tria l’idioma». El selector de dalt d’aquesta guia només canvia el tutorial.",
        ["Català, castellà o anglès", "La tria afecta les pantalles de tothom i els avisos i correus nous."],
        ["Desa l’idioma", "Els noms dels espais i els textos escrits per les persones es conserven tal com són."]
      ],
      colors: [
        "Personalitza els colors compartits",
        "El responsable disposa de quatre paletes a «Tria els colors».",
        ["Paleta de l’entitat", "Obre el selector i tria una paleta. La veurà tothom de l’entitat."],
        ["Clar o fosc", "El mode del capçal és una preferència personal i no canvia la paleta de l’equip."]
      ],
      fosc: [
        "Ajusta la vista i tanca la sessió",
        "Ja has seguit el taller des de la primera reserva fins a l’avís de canvi. Pots tornar a qualsevol secció des del recorregut.",
        ["Mode personal", "Torna a «Clar» o mantén «Fosc» en aquest navegador. Tots dos rols ho poden fer."],
        ["Surt", "En acabar, tanca la sessió des del menú de l’entitat, sobretot si el dispositiu és compartit."]
      ]
    }
  },
  es: {
    ui: {
      guide: "Guía interactiva", skip: "Ir al paso actual", language: "Idioma de la guía",
      contents: "Recorrido", progress: "Progreso", step: "Paso", of: "de",
      navigation: "Navegación por pasos", back: "Anterior", next: "Siguiente", restart: "Volver al inicio",
      explore: "Explora la pantalla", expand: "Ampliar captura", video: "Ver vídeo",
      close: "Cerrar", in: "Acercar", out: "Alejar", fit: "Ajustar a la pantalla",
      focus: "Mostrar en la captura", screen: "Captura de Espais", error: "No se ha podido cargar el recurso local."
    },
    sections: [
      "¿Qué es Espais?", "Registro y acceso", "Primeros pasos", "Espacios y horarios",
      "Los dos roles", "Coordinadores", "Calendario", "Nueva reserva",
      "Gestión de reservas", "Avisos", "Estadísticas", "Configuración"
    ],
    videos: {
      reserva: "El coordinador elige Aula Nord de 16 a 17 h. Al ver el aviso de aforo, revisa la previsión de 20 personas, la cambia a 14 y reserva.",
      avisos: "El coordinador abre el aviso de cambio, comprueba el nuevo horario y pulsa «Ver la reserva» para ir al calendario."
    },
    steps: {
      calendari: [
        "Un calendario compartido para tu entidad",
        "Espais es una herramienta interna y gratuita para reservar espacios sin solapamientos. Seguiremos al taller de música del Club Tramuntana.",
        ["¿Dónde?", "Cada color identifica un espacio. Usa el selector para ver solo el que te interesa."],
        ["¿Quién?", "El responsable ve todas las reservas y puede filtrarlas por coordinador."],
        ["¿Cuándo?", "Compara horarios en la cuadrícula o consulta las reservas en una lista."]
      ],
      registre: [
        "Registra la entidad y al primer responsable",
        "En la portada, elige «Registrar la entidad». Si tienes una invitación para ser coordinador, pasa al apartado 6.",
        ["La entidad", "Escribe el nombre. La tipología es opcional y puedes describirla con tus propias palabras."],
        ["Tu cuenta", "Indica tu nombre, un correo que puedas consultar y una contraseña de al menos 8 caracteres."],
        ["El idioma", "Elige el que usará toda la entidad y envía el formulario."]
      ],
      verifica: [
        "Activa la cuenta desde el correo",
        "Abre el enlace de verificación que recibirás por correo. Solo se puede usar una vez y caduca a las 24 horas.",
        ["Activar la cuenta", "Confirma tu dirección en esta pantalla. Si el enlace ha caducado, solicita otro. Para entrar tendrás que iniciar sesión."]
      ],
      sessio: [
        "Inicia sesión en dos pasos",
        "El acceso es el mismo para ambos roles. Espais reconoce tu cuenta y te muestra las opciones que te corresponden.",
        ["Identifícate", "Introduce tu correo y contraseña y pulsa «Entrar»."],
        ["Sigue en la misma ventana", "Tienes dos minutos para introducir el código de seis cifras que aparece en ella. No se envía por correo."],
        ["¿Has olvidado la contraseña?", "Usa el enlace de recuperación y vuelve a iniciar sesión."]
      ],
      inici: [
        "Prepara la entidad para las reservas",
        "Al entrar por primera vez como responsable verás la lista de espacios vacía. En el móvil, abre el menú de la entidad para ver las opciones.",
        ["Definir el primer espacio", "Empieza por el que necesita el taller. No hace falta añadirlos todos a la vez."],
        ["Invitar coordinadores", "Puedes hacerlo más adelante. Para crear la primera reserva necesitarás un coordinador."]
      ],
      nou: [
        "Configura Aula Nord",
        "En «Espacios», el responsable da a cada espacio un nombre único dentro de la entidad.",
        ["Aforo y equipamiento", "Indica un aforo mayor que cero. En este caso es de 18 personas. Puedes describir el equipamiento con texto libre."],
        ["Disponibilidad", "Marca los días de apertura y elige una hora de inicio y otra de fin para cada día. Se usa el horario de Europe/Madrid."],
        ["Guardar el espacio", "Revisa las franjas antes de guardar. Determinan a qué horas se puede reservar."]
      ],
      edita: [
        "Cambia el horario o desactiva un espacio",
        "Elige «Editar» en la tarjeta del espacio. Puedes modificar el nombre, el aforo y el equipamiento.",
        ["Espacio activo", "Desmarca la casilla para impedir nuevas reservas. Se mantienen el historial y las reservas existentes."],
        ["Horario semanal", "Ajusta los días y las horas y guarda los cambios. Revisa por separado las reservas anteriores."]
      ],
      espais: [
        "El responsable organiza los espacios",
        "Gestiona la entidad, invita a coordinadores y puede cambiar el horario de cualquier reserva de la entidad o anularla. No crea reservas.",
        ["Calendario", "Accede al calendario general desde la tarjeta de un espacio activo."],
        ["Añadir un espacio", "Amplía la lista cuando haya más espacios disponibles."],
        ["Editar", "Actualiza los datos del espacio. Al lado tienes el acceso a sus estadísticas."]
      ],
      coordinador: [
        "El coordinador hace las reservas",
        "Puede reservar para una actividad interna o abierta al público. El público no reserva directamente en Espais.",
        ["Un menú distinto", "Tienes acceso a Espacios, Calendario y Avisos. No puedes enviar invitaciones ni ver las estadísticas globales."],
        ["Reservar", "Elige una tarjeta para consultar la disponibilidad de ese espacio. Solo puedes gestionar tus propias reservas."]
      ],
      convida: [
        "Invita a quien hará las reservas",
        "Como responsable, abre «Invitar coordinadores». La invitación da acceso como coordinador sin tener que asignar permisos.",
        ["Correo del coordinador", "Usa una dirección que aún no tenga cuenta. Cada cuenta pertenece a una sola entidad."],
        ["Crear invitación", "El enlace dura 14 días. Si el correo no se puede enviar, copia el enlace y compártelo en privado."]
      ],
      accepta: [
        "Entra con una invitación",
        "Abre el enlace que te ha enviado el responsable y comprueba el nombre de la entidad y el correo.",
        ["Crea tu cuenta", "Escribe el nombre que verá el responsable en el calendario y elige una contraseña."],
        ["Aceptar y entrar", "Al aceptar, verificas tu correo e inicias sesión como coordinador. No registres otra entidad."]
      ],
      disponibilitat: [
        "Busca una franja libre",
        "Como coordinador, abre «Calendario». Si dejas «Todos los espacios», solo verás tus reservas.",
        ["Elige Aula Nord", "«Tuya» identifica una reserva propia. «Ocupado» indica que otra persona ya ha reservado esa franja."],
        ["Cuadrícula o lista", "Cambia de vista para comparar franjas o leer las horas exactas."],
        ["Nueva reserva", "Pulsa el botón o toca una franja libre dentro del horario del espacio."]
      ],
      llista: [
        "Consulta las reservas en una lista",
        "Esta vista resulta práctica en el móvil. Cada fila muestra el espacio, el día, el horario y si la reserva es tuya.",
        ["Cambia de período", "Avanza o retrocede sin perder el filtro de espacio."],
        ["Abrir", "Consulta el detalle de una reserva tuya. No puedes abrir las franjas ocupadas por otros coordinadores."]
      ],
      reserva: [
        "Reserva Aula Nord para el taller",
        "En «Nueva reserva», comprueba el espacio y la fecha. El vídeo muestra cómo reservar una hora para 14 personas.",
        ["Hora de inicio", "Elige las 16 h. Una reserva puede empezar justo cuando termina otra."],
        ["Duración", "Elige 1 h. Toda la franja debe estar libre y dentro del horario."],
        ["Personas previstas", "Es opcional. Si indicas 20 y el aforo es de 18, verás un aviso que no impide reservar."],
        ["Reservar", "Revisa el resumen y confirma. Si alguien se ha adelantado, elige otra franja."]
      ],
      detall: [
        "Consulta o modifica tu reserva",
        "Abre la reserva de 16 a 17 h en el calendario. El horario y las personas previstas se guardan por separado.",
        ["Cambiar el horario", "Elige una fecha y una hora libres y confirma. También puedes arrastrar la reserva en la cuadrícula. Se mantiene la duración."],
        ["Guardar las personas previstas", "Actualiza la estimación. No se registra quién ha asistido."],
        ["Anular", "Abre la confirmación si ya no necesitas el espacio."]
      ],
      anulla: [
        "Revisa la reserva antes de anularla",
        "Comprueba el espacio, la fecha y la hora. La anulación es definitiva.",
        ["¿Es la reserva correcta?", "Si quieres conservarla, pulsa «Atrás». Es lo que haremos para seguir con el ejemplo."],
        ["Anular", "Si confirmas, la franja queda libre y se conserva el historial. Para recuperarla, tendrás que hacer otra reserva."]
      ],
      canvi: [
        "Cuando el responsable cambia la hora",
        "Ahora vemos la misma reserva desde la cuenta del responsable. El taller pasa de las 16 a las 17 h.",
        ["Nuevo horario", "El responsable puede elegir otra franja libre o anular la reserva. En ambos casos se avisa al coordinador."],
        ["Cambiar el horario", "Tras el cambio, el coordinador ya no puede mover ni anular esta reserva. Sí puede ajustar las personas previstas."]
      ],
      avisos: [
        "Entérate de los cambios",
        "En «Avisos», el coordinador recibe los cambios de horario y las anulaciones que hace el responsable.",
        ["Abre el aviso", "Compara el horario original con el nuevo. Al abrirlo en Espais se marca como leído."],
        ["Ver la reserva", "Ve al calendario y avisa al grupo del cambio. Las reservas anuladas ya no aparecen allí."]
      ],
      lectura: [
        "Gestiona los avisos leídos",
        "Si el servicio está configurado, también puedes recibir correos. En «Avisos» puedes activar o desactivar las notificaciones del navegador si están disponibles.",
        ["Archivar", "Solo puedes archivar avisos leídos. Salen de la bandeja y se eliminan al cabo de tres semanas."],
        ["Ver la reserva", "Comprueba el nuevo horario antes de archivar. Recibir una notificación en el dispositivo no cuenta como lectura."]
      ],
      enviats: [
        "Comprueba si han leído el aviso",
        "El responsable puede consultar «Avisos enviados» incluso si la reserva se ha anulado.",
        ["Envío y lectura", "El aviso de Aula Nord ya figura como leído. El de la anulación de Estudi Blau aún está pendiente de lectura."]
      ],
      estadistiques: [
        "Interpreta la ocupación del mes",
        "Solo el responsable ve «Estadísticas». Mide el uso del tiempo disponible, no cuántas personas han participado.",
        ["Mes", "Elige el período. Deja «Mostrar un ejemplo» desactivado para consultar los datos de la entidad."],
        ["Ocupación global", "95 horas reservadas de 837 disponibles equivalen al 11,4 %. Las anuladas no suman horas."],
        ["Reservas por espacio", "Aula Nord tiene 34 de las 67 reservas confirmadas: el 51 % de las reservas, no de las horas."]
      ],
      comparativa: [
        "Compara espacios y consulta el detalle",
        "Baja por la página de «Estadísticas» para ver de dónde salen las cifras.",
        ["Ocupación por espacio", "Aula Nord tiene 48 horas reservadas de 279 disponibles: un 17,2 %. Cada espacio tiene su propio horario."],
        ["Reservas del período", "Revisa por orden de fecha el horario, el espacio, el coordinador y el estado de cada reserva."]
      ],
      idioma: [
        "Elige el idioma de la entidad",
        "El responsable puede cambiarlo en «Elegir el idioma». El selector de la parte superior de esta guía solo cambia el tutorial.",
        ["Catalán, castellano o inglés", "La elección afecta a las pantallas de todo el equipo y a los nuevos avisos y correos."],
        ["Guardar el idioma", "Los nombres de los espacios y los textos escritos por las personas no se traducen."]
      ],
      colors: [
        "Personaliza los colores compartidos",
        "El responsable dispone de cuatro paletas en «Elegir los colores».",
        ["Paleta de la entidad", "Abre el selector y elige una paleta. La verá toda la entidad."],
        ["Claro u oscuro", "El modo de la cabecera es una preferencia personal y no cambia la paleta del equipo."]
      ],
      fosc: [
        "Ajusta la vista y cierra la sesión",
        "Ya has seguido al taller desde la primera reserva hasta el aviso del cambio. Puedes volver a cualquier apartado del recorrido.",
        ["Modo personal", "Vuelve a «Claro» o mantén «Oscuro» en este navegador. Ambos roles pueden hacerlo."],
        ["Salir", "Al terminar, cierra la sesión desde el menú de la entidad, sobre todo si compartes el dispositivo."]
      ]
    }
  },
  en: {
    ui: {
      guide: "Interactive guide", skip: "Skip to current step", language: "Guide language",
      contents: "Guide sections", progress: "Progress", step: "Step", of: "of",
      navigation: "Step navigation", back: "Previous", next: "Next", restart: "Start again",
      explore: "Explore the screen", expand: "Enlarge screenshot", video: "Watch video",
      close: "Close", in: "Zoom in", out: "Zoom out", fit: "Fit to screen",
      focus: "Show on screen", screen: "Espais screenshot", error: "Could not load the local file."
    },
    sections: [
      "What is Espais?", "Signing up and in", "Getting started", "Spaces and hours",
      "The two roles", "Coordinators", "Calendar", "New booking",
      "Managing bookings", "Notices", "Statistics", "Settings"
    ],
    videos: {
      reserva: "The coordinator selects Aula Nord from 16:00 to 17:00. A capacity warning prompts them to check the estimate, change it from 20 to 14 people and book.",
      avisos: "The coordinator opens a notice, checks the new time and selects “View the booking” to go to the calendar."
    },
    steps: {
      calendari: [
        "One shared calendar for your organisation",
        "Espais is a free internal tool that helps teams avoid double bookings. Follow Club Tramuntana’s music workshop as it finds a space.",
        ["Where?", "Each colour represents a space. Use the space filter to focus on just one."],
        ["Who?", "The manager can see every booking and filter by coordinator."],
        ["When?", "Compare times in the grid or switch to a list of bookings."]
      ],
      registre: [
        "Register your organisation and its first manager",
        "Select “Register your organisation” on the home page. If you’ve been invited as a coordinator, skip to section 6.",
        ["Organisation", "Enter its name. You can also describe the type of organisation in your own words."],
        ["Your account", "Enter your name, an email address you can access and a password of at least 8 characters."],
        ["Language", "Choose the language everyone in the organisation will use and submit the form."]
      ],
      verifica: [
        "Activate your account by email",
        "Open the verification link in your email. It works once and expires after 24 hours.",
        ["Activate the account", "Confirm your email address on this screen. If the link has expired, request a new one. You’ll still need to sign in."]
      ],
      sessio: [
        "Sign in with a two-step check",
        "Both roles sign in the same way. Espais recognises your account and shows the options available to you.",
        ["Sign in", "Enter your email and password, then select “Sign in”."],
        ["Stay in this window", "Enter the six-digit code displayed here within two minutes. You won’t receive it by email."],
        ["Forgot your password?", "Use the recovery link, then sign in again."]
      ],
      inici: [
        "Get ready to take bookings",
        "The first time you sign in as a manager, the space list is empty. On a phone, open the organisation menu to see the options.",
        ["Define the first space", "Start with the space the workshop needs. You can add the others later."],
        ["Invite coordinators", "This can wait until the space is ready. You’ll need a coordinator to make the first booking."]
      ],
      nou: [
        "Set up Aula Nord",
        "In “Spaces”, the manager gives each space a name that’s unique within the organisation.",
        ["Capacity and equipment", "Enter a capacity greater than zero. This space holds 18 people. You can also describe any equipment provided."],
        ["Availability", "Select the days it’s open and set a start and end time for each day. Times use the Europe/Madrid time zone."],
        ["Save the space", "Check the hours before you save. They determine when coordinators can book."]
      ],
      edita: [
        "Change opening hours or deactivate a space",
        "Select “Edit” on the space card to update the name, capacity or equipment.",
        ["Active space", "Clear the checkbox to prevent new bookings. Existing bookings and booking history are preserved."],
        ["Weekly schedule", "Adjust the days and times, then save your changes. Review existing bookings separately."]
      ],
      espais: [
        "The manager looks after the spaces",
        "Managers run the organisation, invite coordinators and can move or cancel any booking in the organisation. They don’t make bookings.",
        ["Calendar", "Open the full calendar from any active space card."],
        ["Add a space", "Expand the list as more spaces become available."],
        ["Edit", "Update the space details. The link next to it opens statistics for that space."]
      ],
      coordinador: [
        "The coordinator makes bookings",
        "Coordinators can book for internal activities or public events. Members of the public can’t book directly in Espais.",
        ["A different menu", "You have access to Spaces, Calendar and Notices. You can’t invite users or view organisation-wide statistics."],
        ["Book", "Select a card to check that space’s availability. You can only manage your own bookings."]
      ],
      convida: [
        "Invite someone to make bookings",
        "As the manager, select “Invite coordinators”. The invitation grants the coordinator role without any extra permission settings.",
        ["Coordinator’s email", "Use an address that doesn’t already have an account. Each account belongs to one organisation."],
        ["Create invitation", "The link is valid for 14 days. If the email can’t be sent, copy the link and share it privately."]
      ],
      accepta: [
        "Join with an invitation",
        "Open the link from the manager. Check the organisation name and email address before continuing.",
        ["Create your account", "Enter the name the manager will see in the calendar and choose a password."],
        ["Accept and sign in", "Accepting verifies your email and signs you in as a coordinator. Don’t register a new organisation."]
      ],
      disponibilitat: [
        "Find a free slot",
        "Open “Calendar” as a coordinator. With “All spaces” selected, you’ll only see your own bookings.",
        ["Select Aula Nord", "“Yours” marks one of your bookings. “Occupied” means another coordinator has booked the slot."],
        ["Grid or list", "Switch views to compare slots or read the exact times."],
        ["New booking", "Use this button or select a free slot during opening hours."]
      ],
      llista: [
        "Check bookings in a list",
        "This view works well on a phone. Each row shows the space, date, time and whether the booking is yours.",
        ["Change the period", "Move forwards or backwards without losing the space filter."],
        ["Open", "View the details of your own booking. You can’t open slots booked by other coordinators."]
      ],
      reserva: [
        "Book Aula Nord for the workshop",
        "In “New booking”, check the space and date. The video shows how to book an hour for 14 people.",
        ["Start time", "Choose 16:00. A booking can start as soon as another ends."],
        ["Duration", "Choose 1 h. The entire slot must be free and within opening hours."],
        ["Expected people", "This estimate is optional. Enter 20 for a space with a capacity of 18 and you’ll see a warning, not a block."],
        ["Book", "Check the summary and confirm. If someone else has just booked it, choose a different slot."]
      ],
      detall: [
        "View or change your booking",
        "Open the 16:00–17:00 booking in the calendar. The schedule and the estimated number of people are saved separately.",
        ["Change the time", "Pick an available date and time and confirm, or drag the booking in the grid. The duration stays the same."],
        ["Save the expected people", "Update your estimate. Espais doesn’t record who actually came."],
        ["Cancel booking", "Open the confirmation screen if you no longer need the space."]
      ],
      anulla: [
        "Check before cancelling",
        "Review the space, date and time. Cancellation is permanent.",
        ["Is this the right booking?", "To keep it, select “Back”. That’s what we’ll do to continue the example."],
        ["Cancel booking", "Confirming frees the slot and keeps a record in the history. You’ll need a new booking to reclaim the slot."]
      ],
      canvi: [
        "When the manager changes the time",
        "Here’s the same booking from the manager’s account. The workshop is moving from 16:00 to 17:00.",
        ["New time", "The manager can choose another free slot or cancel the booking. Either action sends the coordinator a notice."],
        ["Change the time", "Once the manager reschedules it, the coordinator can no longer move or cancel this booking. They can still update the estimate."]
      ],
      avisos: [
        "Find out what’s changed",
        "“Notices” tells coordinators when the manager reschedules or cancels one of their bookings.",
        ["Open the notice", "Compare the original and new times. Opening the notice in Espais marks it as read."],
        ["View the booking", "Go to the calendar and let your group know about the change. Cancelled bookings no longer appear there."]
      ],
      lectura: [
        "Manage notices you’ve read",
        "You can also receive emails if the service is configured. In “Notices” you can turn browser notifications on or off where available.",
        ["Archive", "Only read notices can be archived. They leave your inbox and are deleted after three weeks."],
        ["View the booking", "Check the new time before archiving. Receiving a device notification doesn’t mark a notice as read."]
      ],
      enviats: [
        "Check whether a notice has been read",
        "The manager can check “Notices sent” even when the booking has been cancelled.",
        ["Read status", "The notice about Aula Nord has been read. The cancellation notice for Estudi Blau is still unread."]
      ],
      estadistiques: [
        "Understand monthly occupancy",
        "Only the manager can view “Statistics”. It measures how much available time was booked, not how many people attended.",
        ["Month", "Select the period. Leave “Show sample data” off to see your organisation’s figures."],
        ["Overall occupancy", "95 booked hours out of 837 available hours gives 11.4% occupancy. Cancelled bookings don’t add any hours."],
        ["Bookings per space", "Aula Nord has 34 of the 67 confirmed bookings. That’s 51% of bookings, not of hours."]
      ],
      comparativa: [
        "Compare spaces and see the details",
        "Scroll down in “Statistics” to see where the figures come from.",
        ["Occupancy per space", "Aula Nord was booked for 48 of its 279 available hours: 17.2%. Each space has its own opening hours."],
        ["Bookings in the period", "Check the time, space, coordinator and status of each booking in date order."]
      ],
      idioma: [
        "Choose the organisation’s language",
        "The manager can change it under “Choose the language”. The language switcher at the top of this guide only affects the tutorial.",
        ["Catalan, Spanish or English", "This sets the language of the interface for everyone, as well as new notices and emails."],
        ["Save the language", "Space names and any text entered by users stay as originally written."]
      ],
      colors: [
        "Set the shared colours",
        "The manager has four palettes to choose from under “Choose colours”.",
        ["Organisation palette", "Open the list and choose a palette. Everyone in the organisation will see it."],
        ["Light or dark", "The mode in the header is a personal preference. It doesn’t change the team’s palette."]
      ],
      fosc: [
        "Adjust the display and sign out",
        "You’ve followed the workshop from the first booking to a change of time. Use the guide sections to revisit any part of the tour.",
        ["Personal display mode", "Switch back to “Light” or keep “Dark” in this browser. Both roles have this option."],
        ["Sign out", "Use the organisation menu to sign out when you’re done, especially on a shared device."]
      ]
    }
  }
};
