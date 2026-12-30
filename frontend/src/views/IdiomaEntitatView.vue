<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { ref } from "vue";

import { IDIOMES, NOM_IDIOMA, esIdioma, t, type Idioma } from "../i18n";
import { ApiError } from "../services/http";
import { requireIdentityApi } from "../services/identitat";
import { useSessioStore } from "../stores/sessio";

const api = requireIdentityApi();
const sessio = useSessioStore();

const triat = ref<Idioma>(sessio.locale);
const enviant = ref(false);
const error = ref("");
const desat = ref(false);

async function desar() {
  if (enviant.value) {
    return;
  }
  error.value = "";
  desat.value = false;
  enviant.value = true;
  try {
    const resultat = await api.actualitzarIdioma(sessio.token, triat.value);
    if (esIdioma(resultat.locale)) {
      triat.value = resultat.locale;
    }
    // Tota l’entitat passa a aquest idioma, també aquesta pantalla.
    sessio.setLocale(resultat.locale);
    desat.value = true;
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : t("idioma.error");
  } finally {
    enviant.value = false;
  }
}
</script>

<template>
  <main class="w-full max-w-md">
    <h1 class="titol-pantalla">{{ t("idioma.titol") }}</h1>
    <p class="mt-2 text-base-content/80">{{ t("idioma.descripcio") }}</p>

    <form class="mt-6 space-y-4" @submit.prevent="desar">
      <fieldset class="fieldset">
        <label class="label" for="idioma-entitat">{{ t("idioma.etiqueta") }}</label>
        <select
          id="idioma-entitat"
          v-model="triat"
          class="select w-full min-h-11"
          name="idioma"
          :disabled="enviant"
        >
          <option v-for="codi in IDIOMES" :key="codi" :value="codi" :lang="codi">{{ NOM_IDIOMA[codi] }}</option>
        </select>
      </fieldset>
      <p v-if="error" class="text-error" role="alert">{{ error }}</p>
      <p v-else-if="desat" class="text-success" role="status">{{ t("idioma.desat") }}</p>
      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
        <Icona nom="desa" /> {{ enviant ? t("idioma.desant") : t("idioma.desa") }}
      </button>
    </form>
  </main>
</template>
