import { computed, reactive, ref } from "vue";

import { idioma, setIdioma, t, type Idioma } from "../i18n";
import { ApiError } from "../services/http";
import { requireIdentityApi, type LliuramentVerificacio } from "../services/identitat";

export function useRegistre() {
  const api = requireIdentityApi();

  const camps = reactive({
    entity_name: "",
    typology: "",
    responsible_name: "",
    email: "",
    password: "",
  });
  /** L’idioma triat per a l’entitat nova: també és el de la pantalla mentre es registra. */
  const idiomaEntitat = computed<Idioma>({
    get: () => idioma.value,
    set: (valor) => setIdioma(valor),
  });
  const errorsCamp = reactive({
    entity_name: "",
    responsible_name: "",
    email: "",
    password: "",
  });
  const errorGlobal = ref("");
  const enviant = ref(false);
  const reenviant = ref(false);
  const pendent = ref(false);
  const missatge = ref("");
  const lliurament = ref<LliuramentVerificacio | "">("");

  function valida(): boolean {
    errorsCamp.entity_name = camps.entity_name.trim() ? "" : t("registre.nomEntitatObligatori");
    errorsCamp.responsible_name = camps.responsible_name.trim()
      ? ""
      : t("registre.nomResponsableObligatori");
    errorsCamp.email = camps.email.trim() ? "" : t("camp.emailObligatori");
    errorsCamp.password =
      camps.password.length >= 8 ? "" : t("camp.contrasenyaCurta");
    return !errorsCamp.entity_name && !errorsCamp.responsible_name && !errorsCamp.email && !errorsCamp.password;
  }

  async function enviar() {
    if (enviant.value || pendent.value) {
      return;
    }
    errorGlobal.value = "";
    if (!valida()) {
      return;
    }
    enviant.value = true;
    try {
      const resultat = await api.registrar({
        entity_name: camps.entity_name,
        typology: camps.typology,
        responsible_name: camps.responsible_name,
        email: camps.email,
        password: camps.password,
        locale: idioma.value,
      });
      missatge.value = resultat.detall;
      lliurament.value = resultat.lliurament;
      pendent.value = true;
    } catch (err) {
      if (pendent.value) {
        return;
      }
      if (err instanceof ApiError && err.status === 409) {
        errorGlobal.value = t("registre.conflicte");
      } else if (err instanceof ApiError) {
        errorGlobal.value = err.message;
      } else {
        errorGlobal.value = t("registre.error");
      }
    } finally {
      enviant.value = false;
    }
  }

  async function reenviar() {
    errorGlobal.value = "";
    reenviant.value = true;
    try {
      const resultat = await api.demanarVerificacio(camps.email.trim());
      missatge.value = resultat.detall;
    } catch {
      errorGlobal.value = t("registre.errorSolicitud");
    } finally {
      reenviant.value = false;
    }
  }

  return {
    camps,
    idiomaEntitat,
    errorsCamp,
    errorGlobal,
    enviant,
    reenviant,
    pendent,
    missatge,
    lliurament,
    enviar,
    reenviar,
  };
}
