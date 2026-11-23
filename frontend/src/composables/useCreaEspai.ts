import { ref } from "vue";
import { useRouter } from "vue-router";

import { diesAFinestres } from "../disponibilitat";
import { t } from "../i18n";
import { ApiError } from "../services/http";
import { requireEspaisApi } from "../services/espais";
import { useSessioStore } from "../stores/sessio";
import { useFormulariEspai } from "./useFormulariEspai";

export function useCreaEspai() {
  const api = requireEspaisApi();
  const sessio = useSessioStore();
  const router = useRouter();
  const { camps, dies, errorsCamp, valida } = useFormulariEspai();

  const errorGlobal = ref("");
  const enviant = ref(false);

  async function enviar() {
    errorGlobal.value = "";
    if (!valida() || !sessio.token) {
      return;
    }
    enviant.value = true;
    try {
      await api.crear(sessio.token, {
        name: camps.name,
        capacity: Number(camps.capacity),
        equipment: camps.equipment,
        windows: diesAFinestres(dies.value),
      });
      await router.push({ name: "espais" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        errorGlobal.value = t("espais.error.nomDuplicat");
      } else if (err instanceof ApiError && err.status === 403) {
        errorGlobal.value = t("espais.error.nomesResponsable");
      } else if (err instanceof ApiError) {
        errorGlobal.value = err.message;
      } else {
        errorGlobal.value = t("espais.error.desar");
      }
    } finally {
      enviant.value = false;
    }
  }

  return { camps, dies, errorsCamp, errorGlobal, enviant, enviar };
}
