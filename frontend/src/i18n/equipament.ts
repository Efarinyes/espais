/**
 * Equipament d’un espai (ADR 0028). El text és lliure i l’escriu la persona, però els termes
 * habituals («Peses», «Pissarra»…) es mostren en l’idioma de l’entitat. No és traducció
 * automàtica: és un diccionari tancat i revisat. Un terme que no hi és es mostra tal com s’ha escrit.
 *
 * Cada concepte té, per idioma, la forma de mostrar (la primera) i variants admeses (singular,
 * plural, sinònims). Es reconeix el terme en qualsevol dels tres idiomes, de manera que un text
 * escrit en castellà també es veu en català o en anglès.
 */
import { idioma, type Idioma } from "./index";

type Concepte = Record<Idioma, readonly string[]>;

const CONCEPTES: readonly Concepte[] = [
  { ca: ["peses", "pesa"], es: ["pesas", "pesa"], en: ["weights", "weight"] },
  { ca: ["bicicletes", "bicicleta"], es: ["bicicletas", "bicicleta"], en: ["bikes", "bike", "bicycles", "bicycle"] },
  {
    ca: ["bicicletes estàtiques", "bicicleta estàtica"],
    es: ["bicicletas estáticas", "bicicleta estática"],
    en: ["exercise bikes", "exercise bike", "stationary bikes", "stationary bike"],
  },
  {
    ca: ["màquines de rem", "màquina de rem", "màquines rem", "màquina rem"],
    es: ["máquinas de remo", "máquina de remo", "máquinas remo"],
    en: ["rowing machines", "rowing machine", "rowers"],
  },
  { ca: ["matalassos", "matalàs"], es: ["colchonetas", "colchoneta", "colchones", "colchón"], en: ["mats", "mat", "mattresses", "mattress"] },
  { ca: ["estores", "estora"], es: ["esterillas", "esterilla"], en: ["yoga mats", "yoga mat"] },
  { ca: ["pissarra", "pissarres"], es: ["pizarra", "pizarras"], en: ["blackboard", "blackboards"] },
  { ca: ["pissarra blanca", "pissarres blanques"], es: ["pizarra blanca", "pizarras blancas"], en: ["whiteboard", "whiteboards"] },
  { ca: ["projector", "projectors"], es: ["proyector", "proyectores"], en: ["projector", "projectors"] },
  { ca: ["pantalla", "pantalles"], es: ["pantalla", "pantallas"], en: ["screen", "screens"] },
  { ca: ["ordinador", "ordinadors"], es: ["ordenador", "ordenadores"], en: ["computer", "computers"] },
  { ca: ["impressora", "impressores"], es: ["impresora", "impresoras"], en: ["printer", "printers"] },
  { ca: ["televisió", "televisions", "tele"], es: ["televisión", "televisiones", "tele"], en: ["television", "televisions", "tv"] },
  { ca: ["altaveus", "altaveu"], es: ["altavoces", "altavoz"], en: ["speakers", "speaker"] },
  { ca: ["micròfon", "micròfons"], es: ["micrófono", "micrófonos"], en: ["microphone", "microphones"] },
  { ca: ["equip de so", "equip de música"], es: ["equipo de sonido", "equipo de música"], en: ["sound system", "music system"] },
  { ca: ["megafonia"], es: ["megafonía"], en: ["public address system", "pa system"] },
  { ca: ["piano", "pianos"], es: ["piano", "pianos"], en: ["piano", "pianos"] },
  { ca: ["guitarra", "guitarres"], es: ["guitarra", "guitarras"], en: ["guitar", "guitars"] },
  { ca: ["bateria"], es: ["batería"], en: ["drum kit", "drums"] },
  { ca: ["cadires", "cadira"], es: ["sillas", "silla"], en: ["chairs", "chair"] },
  { ca: ["taules", "taula"], es: ["mesas", "mesa"], en: ["tables", "table"] },
  { ca: ["bancs", "banc"], es: ["bancos", "banco"], en: ["benches", "bench"] },
  { ca: ["armari", "armaris"], es: ["armario", "armarios"], en: ["cupboard", "cupboards", "wardrobe"] },
  { ca: ["prestatgeries", "prestatgeria"], es: ["estanterías", "estantería"], en: ["shelves", "shelving"] },
  { ca: ["escenari"], es: ["escenario"], en: ["stage"] },
  { ca: ["teló", "cortines"], es: ["telón", "cortinas"], en: ["curtain", "curtains"] },
  { ca: ["wifi", "wi-fi"], es: ["wifi", "wi-fi"], en: ["wifi", "wi-fi"] },
  { ca: ["aire condicionat"], es: ["aire acondicionado"], en: ["air conditioning"] },
  { ca: ["calefacció"], es: ["calefacción"], en: ["heating"] },
  { ca: ["ventiladors", "ventilador"], es: ["ventiladores", "ventilador"], en: ["fans", "fan"] },
  { ca: ["espills", "mirall"], es: ["espejos", "espejo"], en: ["mirrors", "mirror"] },
  { ca: ["vestidors", "vestidor"], es: ["vestuarios", "vestuario"], en: ["changing rooms", "changing room"] },
  { ca: ["dutxes", "dutxa"], es: ["duchas", "ducha"], en: ["showers", "shower"] },
  { ca: ["lavabo", "lavabos"], es: ["aseo", "aseos"], en: ["toilet", "toilets"] },
  { ca: ["cuina", "cuineta"], es: ["cocina", "cocinilla"], en: ["kitchen", "kitchenette"] },
  { ca: ["nevera", "neveres"], es: ["nevera", "neveras"], en: ["fridge", "fridges"] },
  { ca: ["microones"], es: ["microondas"], en: ["microwave"] },
  { ca: ["cafetera", "cafeteres"], es: ["cafetera", "cafeteras"], en: ["coffee machine", "coffee maker"] },
  { ca: ["porteries", "porteria"], es: ["porterías", "portería"], en: ["goals", "goal"] },
  { ca: ["cistelles de bàsquet", "cistella de bàsquet", "cistelles"], es: ["canastas de baloncesto", "canasta de baloncesto", "canastas"], en: ["basketball hoops", "basketball hoop", "hoops"] },
  { ca: ["pilotes", "pilota"], es: ["pelotas", "pelota", "balones", "balón"], en: ["balls", "ball"] },
  { ca: ["tatami", "tatamis"], es: ["tatami", "tatamis"], en: ["tatami", "tatami mats"] },
  { ca: ["cintes de córrer", "cinta de córrer"], es: ["cintas de correr", "cinta de correr"], en: ["treadmills", "treadmill"] },
  { ca: ["mancuernes", "mancuerna"], es: ["mancuernas", "mancuerna"], en: ["dumbbells", "dumbbell"] },
  { ca: ["cavallet", "cavallets"], es: ["caballete", "caballetes"], en: ["easel", "easels"] },
  { ca: ["cadires de rodes"], es: ["sillas de ruedas"], en: ["wheelchairs"] },
  { ca: ["accés per a cadires de rodes", "accessible"], es: ["acceso para sillas de ruedas", "accesible"], en: ["wheelchair access", "accessible"] },
  { ca: ["farmaciola", "farmaciola de primers auxilis"], es: ["botiquín", "botiquín de primeros auxilios"], en: ["first aid kit"] },
];

const CONJUNCIO: Record<Idioma, string> = { ca: "i", es: "y", en: "and" };

function normalitza(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\.+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const PER_TERME: ReadonlyMap<string, Concepte> = (() => {
  const mapa = new Map<string, Concepte>();
  for (const concepte of CONCEPTES) {
    for (const codi of Object.keys(concepte) as Idioma[]) {
      for (const terme of concepte[codi]) {
        const clau = normalitza(terme);
        if (!mapa.has(clau)) {
          mapa.set(clau, concepte);
        }
      }
    }
  }
  return mapa;
})();

/** La majúscula inicial de l’original (si en tenia) es conserva al terme traduït. */
function ambInicial(original: string, traduit: string): string {
  const primera = original.trimStart().charAt(0);
  if (primera === "" || primera === primera.toLowerCase()) {
    return traduit;
  }
  return traduit.charAt(0).toUpperCase() + traduit.slice(1);
}

function traduirTerme(terme: string, destí: Idioma): string {
  const net = terme.trim();
  if (net === "") {
    return net;
  }
  const concepte = PER_TERME.get(normalitza(net));
  if (concepte) {
    const clau = normalitza(net);
    // Ja és una forma admesa de l’idioma de destí: es respecta com l’ha escrit la persona.
    if (concepte[destí].some((forma) => normalitza(forma) === clau)) {
      return net;
    }
    return ambInicial(net, concepte[destí][0] as string);
  }
  // «Peses i bicicletes»: només es tradueix si totes les parts són conegudes.
  const parts = net.split(/\s+(?:i|y|and|&)\s+/i);
  if (parts.length > 1 && parts.every((part) => PER_TERME.has(normalitza(part)))) {
    return parts.map((part) => traduirTerme(part, destí)).join(` ${CONJUNCIO[destí]} `);
  }
  return net;
}

/**
 * L’equipament en l’idioma indicat (per defecte, el de la pantalla). Els elements se separen amb
 * coma, punt i coma o salt de línia; els que no són al diccionari es deixen tal qual.
 */
export function traduirEquipament(text: string, destí: Idioma = idioma.value): string {
  if (text.trim() === "") {
    return "";
  }
  const separadors = /([,;\n]+)/;
  return text
    .split(separadors)
    .map((tros, index) => (index % 2 === 1 ? tros : traduirTerme(tros, destí)))
    .join("")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,;])/g, "$1")
    .replace(/([,;])(?=\S)/g, "$1 ")
    .trim();
}
