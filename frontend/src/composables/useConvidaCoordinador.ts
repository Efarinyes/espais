import { computed, reactive, ref } from "vue";

import { t } from "../i18n";
import { ApiError } from "../services/http";
import { requireIdentityApi, type LliuramentInvitacio } from "../services/identitat";
import { useSessioStore } from "../stores/sessio";

export function useConvidaCoordinador() {
  const api = requireIdentityApi();
  const sessio = useSessioStore();

  const camps = reactive({ email: "" });
  const errorsCamp = reactive({ email: "" });
  const errorGlobal = ref("");
  const enviant = ref(false);
  const acceptUrl = ref("");
  const copiat = ref(false);
  const delivery = ref<LliuramentInvitacio | "">("");

  const avis = computed(() => {
    if (delivery.value === "sent") {
      return t("convida.avis.sent");
    }
    if (delivery.value === "unavailable") {
      return t("convida.avis.unavailable");
    }
    if (delivery.value === "failed") {
      return t("convida.avis.failed");
    }
    return "";
  });

  const enllacComplet = computed(() => {
    if (!acceptUrl.value) {
      return "";
    }
    return `${window.location.origin}${acceptUrl.value}`;
  });

  function valida(): boolean {
    errorsCamp.email = camps.email.trim() ? "" : t("convida.errorEmailObligatori");
    return !errorsCamp.email;
  }

  async function enviar() {
    errorGlobal.value = "";
    copiat.value = false;
    acceptUrl.value = "";
    delivery.value = "";
    if (!valida()) {
      return;
    }
    enviant.value = true;
    try {
      const dto = await api.convidarCoordinador(sessio.token, camps.email);
      delivery.value = dto.delivery;
      acceptUrl.value = dto.delivery === "sent" ? "" : dto.accept_url;
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        errorGlobal.value = t("convida.error403");
      } else if (err instanceof ApiError && err.status === 409) {
        errorGlobal.value = t("convida.error409");
      } else if (err instanceof ApiError) {
        errorGlobal.value = err.message;
      } else {
        errorGlobal.value = t("convida.errorGeneric");
      }
    } finally {
      enviant.value = false;
    }
  }

  async function copiarEnllac() {
    if (!enllacComplet.value) {
      return;
    }
    try {
      await navigator.clipboard.writeText(enllacComplet.value);
      copiat.value = true;
    } catch {
      copiat.value = false;
    }
  }

  return {
    camps,
    errorsCamp,
    errorGlobal,
    enviant,
    acceptUrl,
    enllacComplet,
    copiat,
    avis,
    enviar,
    copiarEnllac,
  };
}
