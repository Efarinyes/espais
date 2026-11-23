import { defineStore } from "pinia";
import { computed, ref } from "vue";

import { PALETA_PER_DEFECTE, paletaDe, type PaletaId } from "../aparenca";
import { esRolConegut } from "../autoritzacio";
import { idiomaOPerDefecte, setIdioma, type Idioma } from "../i18n";
import type { SessioDto } from "../services/identitat";

const STORAGE_KEY = "espais.sessio";

type SessioDesada = {
  token: string;
  entityId: string;
  entityName: string;
  userName: string;
  role: string;
  typology: string | null;
  palette: PaletaId;
  locale?: Idioma;
};

function llegirDesada(): SessioDesada | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as SessioDesada;
    return { ...parsed, palette: paletaDe(parsed.palette) };
  } catch {
    return null;
  }
}

export const useSessioStore = defineStore("sessio", () => {
  const desada = llegirDesada();
  const token = ref(desada?.token ?? "");
  const entityId = ref(desada?.entityId ?? "");
  const entityName = ref(desada?.entityName ?? "");
  const userName = ref(desada?.userName ?? "");
  const role = ref(desada?.role ?? "");
  const typology = ref<string | null>(desada?.typology ?? null);
  const palette = ref<PaletaId>(desada?.palette ?? PALETA_PER_DEFECTE);
  const locale = ref<Idioma>(idiomaOPerDefecte(desada?.locale));
  const confirmada = ref(desada?.token ? false : true);
  if (desada?.token) {
    setIdioma(locale.value);
  }

  const iniciada = computed(() => token.value.length > 0 && entityId.value.length > 0);

  function persistir() {
    if (!iniciada.value) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const payload: SessioDesada = {
      token: token.value,
      entityId: entityId.value,
      entityName: entityName.value,
      userName: userName.value,
      role: role.value,
      typology: typology.value,
      palette: palette.value,
      locale: locale.value,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function aplicarVista(view: Omit<SessioDto, "token">) {
    if (!esRolConegut(view.role)) {
      sortir();
      return;
    }
    entityId.value = view.entity_id;
    entityName.value = view.entity_name;
    userName.value = view.user_name;
    role.value = view.role;
    typology.value = view.typology;
    palette.value = paletaDe(view.palette);
    setLocale(view.locale, false);
    confirmada.value = true;
    persistir();
  }

  function iniciar(dto: SessioDto) {
    if (!esRolConegut(dto.role)) {
      sortir();
      return;
    }
    token.value = dto.token;
    aplicarVista(dto);
  }

  /** L’idioma de l’entitat: és el de tota la pantalla mentre la sessió és iniciada. */
  function setLocale(valor: string | undefined, desar = true) {
    locale.value = idiomaOPerDefecte(valor);
    setIdioma(locale.value);
    if (desar) {
      persistir();
    }
  }

  function setPalette(valor: string) {
    palette.value = paletaDe(valor);
    persistir();
  }

  function sortir() {
    token.value = "";
    entityId.value = "";
    entityName.value = "";
    userName.value = "";
    role.value = "";
    typology.value = null;
    palette.value = PALETA_PER_DEFECTE;
    confirmada.value = true;
    persistir();
  }

  return {
    token,
    entityId,
    entityName,
    userName,
    role,
    typology,
    palette,
    locale,
    confirmada,
    iniciada,
    iniciar,
    aplicarVista,
    setPalette,
    setLocale,
    sortir,
  };
});
