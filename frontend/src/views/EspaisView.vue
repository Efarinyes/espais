<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { potAccedir } from "../autoritzacio";
import EspaiTargeta from "../components/EspaiTargeta.vue";
import { useLlistaEspais } from "../composables/useLlistaEspais";
import { t } from "../i18n";
import { useSessioStore } from "../stores/sessio";

const sessio = useSessioStore();
const { espais, carregant, error } = useLlistaEspais();

const esResponsable = computed(() => potAccedir("espai-nou", sessio.role));
const llistaAmpla = computed(() => !error.value && !carregant.value && espais.value.length > 0);
</script>

<template>
  <main class="w-full" :class="llistaAmpla ? '' : 'max-w-xl'">
    <div class="espais-capcalera flex flex-wrap items-center justify-between gap-3">
      <h1 class="titol-pantalla">{{ t("espais.titol", { entitat: sessio.entityName }) }}</h1>
      <RouterLink
        v-if="esResponsable && espais.length > 0 && !carregant && !error"
        class="btn btn-primary min-h-11"
        to="/espais/nou"
      >
        <Icona nom="mes" /> {{ t("espais.afegeix") }}
      </RouterLink>
    </div>

    <div v-if="error" class="alert alert-error mt-6" role="alert">
      <span>{{ error }}</span>
    </div>
    <p v-else-if="carregant" class="mt-6">{{ t("espais.carregant") }}</p>

    <section v-else-if="espais.length === 0" class="card bg-base-100 shadow-sm mt-6" aria-labelledby="buit-espais">
      <div class="card-body">
        <template v-if="esResponsable">
          <h2 id="buit-espais" class="card-title">{{ t("espais.buit.titolResponsable") }}</h2>
          <p>{{ t("espais.buit.textResponsable") }}</p>
          <RouterLink class="btn btn-primary min-h-11" to="/espais/nou"><Icona nom="mes" /> {{ t("espais.buit.definirPrimer") }}</RouterLink>
        </template>
        <template v-else>
          <h2 id="buit-espais" class="card-title">{{ t("espais.buit.titolCoordinador") }}</h2>
          <p>{{ t("espais.buit.textCoordinador") }}</p>
        </template>
      </div>
    </section>

    <ul v-else class="espais-llista mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 items-stretch">
      <EspaiTargeta
        v-for="espai in espais"
        :key="espai.id"
        :espai="espai"
        :pot-editar="esResponsable"
        :accio-calendari="esResponsable ? t('espais.accioCalendari') : t('espais.accioReservar')"
        :calendari-global="esResponsable"
      />
    </ul>
  </main>
</template>
