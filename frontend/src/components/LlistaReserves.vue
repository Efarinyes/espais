<script setup lang="ts">
import Icona from "./Icona.vue";
import type { FilaReserva } from "../calendari";
import { t } from "../i18n";

defineProps<{
  files: FilaReserva[];
  periode: string;
  carregant: boolean;
  fallida: boolean;
}>();

const emit = defineEmits<{
  obrir: [id: string];
  anterior: [];
  seguent: [];
}>();
</script>

<template>
  <section class="mt-4" aria-labelledby="llista-reserves-periode">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h2 id="llista-reserves-periode" class="text-base font-semibold">{{ periode }}</h2>
      <div class="flex gap-2">
        <button class="btn min-h-11" type="button" @click="emit('anterior')"><Icona nom="enrere" /> {{ t("comu.anterior") }}</button>
        <button class="btn min-h-11" type="button" @click="emit('seguent')"><Icona nom="endavant" /> {{ t("comu.seguent") }}</button>
      </div>
    </div>

    <p v-if="carregant" class="mt-4" role="status">{{ t("calendari.llistaReserves.carregant") }}</p>
    <p v-else-if="fallida && files.length === 0" class="mt-4" role="alert">{{ t("calendari.llistaReserves.fallida") }}</p>
    <p v-else-if="files.length === 0" class="mt-4">{{ t("calendari.llistaReserves.buida") }}</p>
    <ul v-else class="mt-4" :aria-label="t('calendari.llistaReserves.aria')">
      <li
        v-for="fila in files"
        :key="fila.id"
        class="flex flex-col gap-2 border-b border-base-300 py-4 sm:flex-row sm:items-center sm:justify-between"
        :class="{
          'border-l-4 border-l-base-content pl-4': fila.paper === 'teva',
          'opacity-80': fila.paper === 'ocupada',
        }"
      >
        <div>
          <p class="font-semibold">{{ fila.espai }}</p>
          <p>{{ fila.data }}</p>
          <p class="text-sm">{{ fila.interval }} · {{ fila.propietat }}</p>
        </div>
        <button
          v-if="fila.obrible"
          class="btn btn-outline min-h-11"
          type="button"
          @click="emit('obrir', fila.id)"
        >
          <Icona nom="ull" /> {{ t("comu.obre") }}
        </button>
      </li>
    </ul>
  </section>
</template>
