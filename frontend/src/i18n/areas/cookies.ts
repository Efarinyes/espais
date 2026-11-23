import { definirMissatges } from "../definir";

/** Política de cookies. El text legal és el mateix en els tres idiomes; la referència és el català. */
export default definirMissatges({
  ca: {
    "cookies.titol": "Política de cookies",
    "cookies.data": "23 de novembre de 2026",
    "cookies.queSon.titol": "Què són les cookies i les tecnologies similars",
    "cookies.queSon.p1":
      "Les cookies són fitxers que un lloc pot desar al teu aparell. La llei tracta de la mateixa manera altres tecnologies que desen o llegeixen informació al dispositiu, com l’emmagatzematge local del navegador o la memòria cau de l’aplicació. En català, de les cookies també se’n diu galetes.",
    "cookies.queSon.p2":
      "Espais no fa servir galetes HTTP. Fa servir les tecnologies d’aquesta pàgina, totes pròpies.",
    "cookies.quiInforma.titol": "Qui informa",
    "cookies.quiInforma.text":
      "El peu de pàgina identifica Eduard Farinyes. A l’aplicació no hi ha publicats ni una adreça postal, ni un NIF, ni un correu de contacte. Tampoc no hi ha una política de privacitat a part d’aquesta pàgina.",
    "cookies.tecnologies.titol": "Quines tecnologies fa servir Espais",
    "cookies.camp.tecnologia": "Tecnologia",
    "cookies.camp.finalitat": "Finalitat",
    "cookies.camp.deQui": "De qui és",
    "cookies.camp.durada": "Durada",
    "cookies.camp.regim": "Règim",
    "cookies.propia": "Pròpia d’Espais.",
    "cookies.emmagatzematgeLocal": "Emmagatzematge local del navegador.",

    "cookies.mode.finalitat":
      "Recordar si la pantalla és clara o fosca. A la primera visita es desa el valor «clar». Si prems Clar o Fosc, es desa l’opció que has triat.",
    "cookies.mode.durada":
      "Fins que canvies el mode o esborres les dades d’aquest lloc. No té data de caducitat.",
    "cookies.mode.regim":
      "Exempta de consentiment. Serveix només per a l’aspecte de la pantalla. No es fa servir per mesurar visites ni per publicitat.",

    "cookies.aparenca.finalitat":
      "Clau antiga. Si el navegador encara la té, Espais només la llegeix per recuperar el mode i passa a fer servir espais.mode. L’aplicació actual no l’escriu.",
    "cookies.aparenca.durada": "La que ja tingui al navegador, fins que esborres les dades del lloc.",
    "cookies.aparenca.regim": "Exempta de consentiment. La finalitat és la mateixa que la del mode de pantalla.",

    "cookies.idioma.finalitat":
      "Recordar l’idioma de l’última entitat amb què has entrat o que has triat en registrar-ne una, perquè les pantalles públiques (inici, entrada, registre) es vegin en aquest idioma. Amb la sessió iniciada, mana l’idioma de l’entitat.",
    "cookies.idioma.durada": "Fins que l’entitat canvia d’idioma, en tries un altre o esborres les dades del lloc.",
    "cookies.idioma.regim":
      "Exempta de consentiment. Serveix només per mostrar la interfície en l’idioma de l’entitat. No es fa servir per mesurar visites ni per publicitat.",

    "cookies.sessio.tecnologia": "Emmagatzematge local del navegador. Només s’escriu quan entres.",
    "cookies.sessio.finalitat":
      "Mantenir la sessió. Conté el codi de sessió, l’identificador i el nom de l’entitat, el nom de la persona, el rol, el tipus d’entitat si n’hi ha, i els colors i l’idioma de l’entitat. No conté la contrasenya ni el correu. El codi de sessió s’envia a l’aplicació en una capçalera d’autorització, no com a cookie.",
    "cookies.sessio.durada":
      "El codi de sessió és vàlid 7 dies. El registre es queda al navegador fins que prems Surt, fins que el servidor rebutja la sessió, o fins que esborres les dades del lloc. Surt revoca el codi al servidor.",
    "cookies.sessio.regim":
      "Exempta de consentiment. És necessària per prestar el servei que demanes en entrar. No es fa servir per a cap altra finalitat.",
    "cookies.sessio.nota":
      "El nom de la persona i el de l’entitat són dades personals. Espais no publica, en una política de privacitat, la informació de l’article 13 del Reglament general de protecció de dades: la base jurídica, els drets i un contacte.",

    "cookies.cau.titol": "Memòria de l’aplicació",
    "cookies.cau.tecnologia": "Memòria cau del navegador, a través del service worker de l’aplicació.",
    "cookies.cau.finalitat":
      "Desar una còpia dels fitxers d’Espais (codi, estils, HTML, icones i manifest) per poder obrir l’aplicació i actualitzar-la. No registra per on navegues.",
    "cookies.cau.durada":
      "Fins que l’aplicació actualitza aquesta còpia o esborres les dades del lloc. No té una caducitat fixa en dies.",
    "cookies.cau.regim": "Exempta de consentiment. És tècnica i només serveix per fer funcionar l’aplicació.",

    "cookies.avis.tecnologia": "Emmagatzematge local del navegador. Només s’escriu quan tanques l’avís.",
    "cookies.avis.finalitat":
      "Recordar que has tancat l’avís, per no tornar-lo a mostrar. El valor és «tancat». No és una acceptació de cookies.",
    "cookies.avis.durada": "Fins que esborres les dades del lloc.",
    "cookies.avis.regim": "Exempta de consentiment. Només recorda el tancament de l’avís.",

    "cookies.noFa.titol": "Què no fa servir",
    "cookies.noFa.text":
      "Espais no fa servir cookies de tercers, analítica, publicitat, xarxes socials, vídeos incrustats ni lletres descarregades d’un altre servidor. La lletra Montserrat va amb l’aplicació. No fa servir l’emmagatzematge de sessió del navegador. No elabora perfils de navegació ni pren decisions automatitzades a partir d’aquestes tecnologies. No transfereix, per aquesta via, dades a tercers països.",

    "cookies.perque.titol": "Per què no et demanem consentiment",
    "cookies.perque.p1":
      "L’article 22.2 de la Llei 34/2002, de serveis de la societat de la informació, exigeix consentiment per desar o llegir informació al dispositiu, excepte quan això és tècnic i només serveix per transmetre una comunicació o per prestar un servei que has demanat. La guia de l’Agència Espanyola de Protecció de Dades de maig de 2024 inclou en aquesta excepció la sessió que demanes en entrar i la personalització de la interfície. El mode per defecte no es dedueix de cap dada teva i no té cap altra finalitat.",
    "cookies.perque.p2":
      "Com que Espais només fa servir tecnologies d’aquest grup, l’avís informa i es pot tancar. No hi ha botó d’acceptar ni de rebutjar, perquè no hi ha res que hagis d’autoritzar. Tancar l’avís no és un consentiment. La guia recomana informar també de les tecnologies exemptes; aquesta pàgina ho fa.",
    "cookies.perque.p3":
      "La renovació del consentiment, com a màxim cada 24 mesos segons la mateixa guia, no s’aplica: no hi ha consentiment per renovar.",

    "cookies.gestionar.titol": "Com ho pots gestionar",
    "cookies.gestionar.mode":
      "Mode clar o fosc: botons Clar i Fosc del capçal. A la pàgina d’inici es veuen en pantalles grans; amb la sessió iniciada, també al telèfon.",
    "cookies.gestionar.sessio":
      "Sessió: Surt. Això esborra espais.sessio d’aquest navegador i revoca el codi de sessió.",
    "cookies.gestionar.avis":
      "Avís: Tanca l’avís. No torna a sortir en aquest navegador fins que esborris les dades del lloc.",
    "cookies.gestionar.consentiment":
      "No hi ha un consentiment per retirar. Si esborres les dades del lloc al navegador, s’eliminen l’emmagatzematge local i la còpia dels fitxers. Si el navegador bloqueja aquest emmagatzematge, Espais no recorda el mode ni la sessió.",

    "cookies.normativa.titol": "Normativa",
    "cookies.normativa.llei": "Llei 34/2002, article 22.2 (BOE)",
    "cookies.normativa.guia": "Guia sobre l’ús de les cookies de l’AEPD (maig de 2024)",
  },
  es: {
    "cookies.titol": "Política de cookies",
    "cookies.data": "23 de noviembre de 2026",
    "cookies.queSon.titol": "Qué son las cookies y las tecnologías similares",
    "cookies.queSon.p1":
      "Las cookies son archivos que un sitio puede guardar en tu dispositivo. La ley trata de la misma manera otras tecnologías que guardan o leen información en el dispositivo, como el almacenamiento local del navegador o la memoria caché de la aplicación.",
    "cookies.queSon.p2":
      "Espais no usa cookies HTTP. Usa las tecnologías de esta página, todas propias.",
    "cookies.quiInforma.titol": "Quién informa",
    "cookies.quiInforma.text":
      "El pie de página identifica a Eduard Farinyes. En la aplicación no hay publicados ni una dirección postal, ni un NIF, ni un correo de contacto. Tampoco hay una política de privacidad aparte de esta página.",
    "cookies.tecnologies.titol": "Qué tecnologías usa Espais",
    "cookies.camp.tecnologia": "Tecnología",
    "cookies.camp.finalitat": "Finalidad",
    "cookies.camp.deQui": "De quién es",
    "cookies.camp.durada": "Duración",
    "cookies.camp.regim": "Régimen",
    "cookies.propia": "Propia de Espais.",
    "cookies.emmagatzematgeLocal": "Almacenamiento local del navegador.",

    "cookies.mode.finalitat":
      "Recordar si la pantalla es clara u oscura. En la primera visita se guarda el valor «claro». Si pulsas Claro u Oscuro, se guarda la opción que has elegido.",
    "cookies.mode.durada":
      "Hasta que cambies el modo o borres los datos de este sitio. No tiene fecha de caducidad.",
    "cookies.mode.regim":
      "Exenta de consentimiento. Sirve solo para el aspecto de la pantalla. No se usa para medir visitas ni para publicidad.",

    "cookies.aparenca.finalitat":
      "Clave antigua. Si el navegador todavía la tiene, Espais solo la lee para recuperar el modo y pasa a usar espais.mode. La aplicación actual no la escribe.",
    "cookies.aparenca.durada": "La que ya tenga en el navegador, hasta que borres los datos del sitio.",
    "cookies.aparenca.regim": "Exenta de consentimiento. La finalidad es la misma que la del modo de pantalla.",

    "cookies.idioma.finalitat":
      "Recordar el idioma de la última entidad con la que has entrado o que has elegido al registrar una, para que las pantallas públicas (inicio, entrada, registro) se vean en ese idioma. Con la sesión iniciada, manda el idioma de la entidad.",
    "cookies.idioma.durada": "Hasta que la entidad cambie de idioma, elijas otro o borres los datos del sitio.",
    "cookies.idioma.regim":
      "Exenta de consentimiento. Sirve solo para mostrar la interfaz en el idioma de la entidad. No se usa para medir visitas ni para publicidad.",

    "cookies.sessio.tecnologia": "Almacenamiento local del navegador. Solo se escribe cuando entras.",
    "cookies.sessio.finalitat":
      "Mantener la sesión. Contiene el código de sesión, el identificador y el nombre de la entidad, el nombre de la persona, el rol, el tipo de entidad si lo hay, y los colores y el idioma de la entidad. No contiene la contraseña ni el correo. El código de sesión se envía a la aplicación en una cabecera de autorización, no como cookie.",
    "cookies.sessio.durada":
      "El código de sesión es válido 7 días. El registro se queda en el navegador hasta que pulsas Salir, hasta que el servidor rechaza la sesión, o hasta que borras los datos del sitio. Salir revoca el código en el servidor.",
    "cookies.sessio.regim":
      "Exenta de consentimiento. Es necesaria para prestar el servicio que pides al entrar. No se usa para ninguna otra finalidad.",
    "cookies.sessio.nota":
      "El nombre de la persona y el de la entidad son datos personales. Espais no publica, en una política de privacidad, la información del artículo 13 del Reglamento general de protección de datos: la base jurídica, los derechos y un contacto.",

    "cookies.cau.titol": "Memoria de la aplicación",
    "cookies.cau.tecnologia": "Memoria caché del navegador, a través del service worker de la aplicación.",
    "cookies.cau.finalitat":
      "Guardar una copia de los archivos de Espais (código, estilos, HTML, iconos y manifiesto) para poder abrir la aplicación y actualizarla. No registra por dónde navegas.",
    "cookies.cau.durada":
      "Hasta que la aplicación actualiza esta copia o borras los datos del sitio. No tiene una caducidad fija en días.",
    "cookies.cau.regim": "Exenta de consentimiento. Es técnica y solo sirve para hacer funcionar la aplicación.",

    "cookies.avis.tecnologia": "Almacenamiento local del navegador. Solo se escribe cuando cierras el aviso.",
    "cookies.avis.finalitat":
      "Recordar que has cerrado el aviso, para no volver a mostrarlo. El valor es «cerrado». No es una aceptación de cookies.",
    "cookies.avis.durada": "Hasta que borras los datos del sitio.",
    "cookies.avis.regim": "Exenta de consentimiento. Solo recuerda el cierre del aviso.",

    "cookies.noFa.titol": "Qué no usa",
    "cookies.noFa.text":
      "Espais no usa cookies de terceros, analítica, publicidad, redes sociales, vídeos incrustados ni tipografías descargadas de otro servidor. La tipografía Montserrat va con la aplicación. No usa el almacenamiento de sesión del navegador. No elabora perfiles de navegación ni toma decisiones automatizadas a partir de estas tecnologías. No transfiere, por esta vía, datos a terceros países.",

    "cookies.perque.titol": "Por qué no te pedimos consentimiento",
    "cookies.perque.p1":
      "El artículo 22.2 de la Ley 34/2002, de servicios de la sociedad de la información, exige consentimiento para guardar o leer información en el dispositivo, salvo cuando es técnico y solo sirve para transmitir una comunicación o para prestar un servicio que has pedido. La guía de la Agencia Española de Protección de Datos de mayo de 2024 incluye en esta excepción la sesión que pides al entrar y la personalización de la interfaz. El modo por defecto no se deduce de ningún dato tuyo y no tiene ninguna otra finalidad.",
    "cookies.perque.p2":
      "Como Espais solo usa tecnologías de este grupo, el aviso informa y se puede cerrar. No hay botón de aceptar ni de rechazar, porque no hay nada que tengas que autorizar. Cerrar el aviso no es un consentimiento. La guía recomienda informar también de las tecnologías exentas; esta página lo hace.",
    "cookies.perque.p3":
      "La renovación del consentimiento, como máximo cada 24 meses según la misma guía, no se aplica: no hay consentimiento que renovar.",

    "cookies.gestionar.titol": "Cómo puedes gestionarlo",
    "cookies.gestionar.mode":
      "Modo claro u oscuro: botones Claro y Oscuro de la cabecera. En la página de inicio se ven en pantallas grandes; con la sesión iniciada, también en el teléfono.",
    "cookies.gestionar.sessio":
      "Sesión: Salir. Esto borra espais.sessio de este navegador y revoca el código de sesión.",
    "cookies.gestionar.avis":
      "Aviso: Cerrar el aviso. No vuelve a salir en este navegador hasta que borres los datos del sitio.",
    "cookies.gestionar.consentiment":
      "No hay un consentimiento que retirar. Si borras los datos del sitio en el navegador, se eliminan el almacenamiento local y la copia de los archivos. Si el navegador bloquea este almacenamiento, Espais no recuerda el modo ni la sesión.",

    "cookies.normativa.titol": "Normativa",
    "cookies.normativa.llei": "Ley 34/2002, artículo 22.2 (BOE)",
    "cookies.normativa.guia": "Guía sobre el uso de las cookies de la AEPD (mayo de 2024)",
  },
  en: {
    "cookies.titol": "Cookie policy",
    "cookies.data": "23 November 2026",
    "cookies.queSon.titol": "What cookies and similar technologies are",
    "cookies.queSon.p1":
      "Cookies are files that a site can store on your device. The law treats in the same way other technologies that store or read information on the device, such as the browser’s local storage or the application cache.",
    "cookies.queSon.p2": "Espais does not use HTTP cookies. It uses the technologies on this page, all of them its own.",
    "cookies.quiInforma.titol": "Who is responsible",
    "cookies.quiInforma.text":
      "The footer identifies Eduard Farinyes. The application publishes no postal address, no tax ID and no contact email. There is also no privacy policy other than this page.",
    "cookies.tecnologies.titol": "Technologies Espais uses",
    "cookies.camp.tecnologia": "Technology",
    "cookies.camp.finalitat": "Purpose",
    "cookies.camp.deQui": "Whose it is",
    "cookies.camp.durada": "Duration",
    "cookies.camp.regim": "Regime",
    "cookies.propia": "Espais’ own.",
    "cookies.emmagatzematgeLocal": "Browser local storage.",

    "cookies.mode.finalitat":
      "Remember whether the screen is light or dark. On the first visit the value “light” is stored. If you press Light or Dark, the option you chose is stored.",
    "cookies.mode.durada": "Until you change the mode or delete this site’s data. It has no expiry date.",
    "cookies.mode.regim":
      "Exempt from consent. It only serves the look of the screen. It is not used to measure visits or for advertising.",

    "cookies.aparenca.finalitat":
      "Old key. If the browser still has it, Espais only reads it to recover the mode and then uses espais.mode. The current application does not write it.",
    "cookies.aparenca.durada": "Whatever it already has in the browser, until you delete the site’s data.",
    "cookies.aparenca.regim": "Exempt from consent. The purpose is the same as that of the display mode.",

    "cookies.idioma.finalitat":
      "Remember the language of the last organisation you signed in to, or the one you chose when registering one, so that the public screens (home, sign in, registration) are shown in that language. Once you are signed in, the organisation’s language applies.",
    "cookies.idioma.durada":
      "Until the organisation changes its language, you choose another one or you delete the site’s data.",
    "cookies.idioma.regim":
      "Exempt from consent. It only serves to show the interface in the organisation’s language. It is not used to measure visits or for advertising.",

    "cookies.sessio.tecnologia": "Browser local storage. It is only written when you sign in.",
    "cookies.sessio.finalitat":
      "Keep the session. It contains the session code, the identifier and name of the organisation, the person’s name, the role, the type of organisation if any, and the organisation’s colours and language. It does not contain the password or the email. The session code is sent to the application in an authorization header, not as a cookie.",
    "cookies.sessio.durada":
      "The session code is valid for 7 days. The record stays in the browser until you press Sign out, until the server rejects the session, or until you delete the site’s data. Sign out revokes the code on the server.",
    "cookies.sessio.regim":
      "Exempt from consent. It is necessary to provide the service you ask for when signing in. It is not used for any other purpose.",
    "cookies.sessio.nota":
      "The person’s name and the organisation’s name are personal data. Espais does not publish, in a privacy policy, the information required by article 13 of the General Data Protection Regulation: the legal basis, the rights and a contact.",

    "cookies.cau.titol": "Application memory",
    "cookies.cau.tecnologia": "Browser cache, through the application’s service worker.",
    "cookies.cau.finalitat":
      "Store a copy of the Espais files (code, styles, HTML, icons and manifest) so that the application can be opened and updated. It does not record where you browse.",
    "cookies.cau.durada":
      "Until the application updates this copy or you delete the site’s data. It has no fixed expiry in days.",
    "cookies.cau.regim": "Exempt from consent. It is technical and only serves to make the application work.",

    "cookies.avis.tecnologia": "Browser local storage. It is only written when you close the notice.",
    "cookies.avis.finalitat":
      "Remember that you closed the notice, so it is not shown again. The value is “closed”. It is not an acceptance of cookies.",
    "cookies.avis.durada": "Until you delete the site’s data.",
    "cookies.avis.regim": "Exempt from consent. It only remembers that the notice was closed.",

    "cookies.noFa.titol": "What it does not use",
    "cookies.noFa.text":
      "Espais does not use third-party cookies, analytics, advertising, social networks, embedded videos or fonts downloaded from another server. The Montserrat font ships with the application. It does not use the browser’s session storage. It builds no browsing profiles and takes no automated decisions based on these technologies. It does not transfer data to third countries by this route.",

    "cookies.perque.titol": "Why we do not ask for your consent",
    "cookies.perque.p1":
      "Article 22.2 of Spanish Law 34/2002 on information society services requires consent to store or read information on the device, except when this is technical and only serves to transmit a communication or to provide a service you have asked for. The May 2024 guidance of the Spanish Data Protection Agency includes in this exception the session you ask for when signing in and the personalisation of the interface. The default mode is not deduced from any data about you and has no other purpose.",
    "cookies.perque.p2":
      "Because Espais only uses technologies of this kind, the notice informs and can be closed. There is no accept or reject button, because there is nothing for you to authorise. Closing the notice is not consent. The guidance recommends informing about exempt technologies too; this page does so.",
    "cookies.perque.p3":
      "Renewal of consent, at most every 24 months according to the same guidance, does not apply: there is no consent to renew.",

    "cookies.gestionar.titol": "How you can manage it",
    "cookies.gestionar.mode":
      "Light or dark mode: the Light and Dark buttons in the header. On the home page they are visible on large screens; once signed in, also on the phone.",
    "cookies.gestionar.sessio":
      "Session: Sign out. This deletes espais.sessio from this browser and revokes the session code.",
    "cookies.gestionar.avis":
      "Notice: Close the notice. It does not appear again in this browser until you delete the site’s data.",
    "cookies.gestionar.consentiment":
      "There is no consent to withdraw. If you delete the site’s data in the browser, the local storage and the copy of the files are removed. If the browser blocks this storage, Espais does not remember the mode or the session.",

    "cookies.normativa.titol": "Legislation",
    "cookies.normativa.llei": "Law 34/2002, article 22.2 (BOE)",
    "cookies.normativa.guia": "AEPD guidance on the use of cookies (May 2024)",
  },
});
