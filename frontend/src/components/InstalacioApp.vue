<script setup lang="ts">
import Icona from "./Icona.vue";
import { useInstalacio } from "../composables/useInstalacio";
import { t } from "../i18n";

const { potInstalar, esIos, instalar } = useInstalacio();
</script>

<template>
  <div v-if="potInstalar || esIos" class="bg-base-200 px-4 py-3">
    <button v-if="potInstalar" class="btn btn-primary min-h-11" type="button" @click="instalar"><Icona nom="descarrega" /> {{ t("comu.instala") }}</button>
    <p v-else>{{ t("comu.instalaIos") }}</p>
  </div>
</template>
