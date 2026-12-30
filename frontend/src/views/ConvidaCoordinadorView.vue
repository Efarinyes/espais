<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { useConvidaCoordinador } from "../composables/useConvidaCoordinador";
import { t } from "../i18n";

const { camps, errorsCamp, errorGlobal, enviant, enllacComplet, copiat, avis, enviar, copiarEnllac } =
  useConvidaCoordinador();
</script>

<template>
  <main class="w-full max-w-md">
    <h1 class="titol-pantalla">{{ t("convida.titol") }}</h1>
    <p class="mt-2 text-base-content/80">
      {{ t("convida.descripcio") }}
    </p>
    <p v-if="avis" class="mt-4" role="status">{{ avis }}</p>

    <div v-if="errorGlobal" class="alert alert-error mt-6" role="alert">
      <span>{{ errorGlobal }}</span>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="enviar">
      <fieldset class="fieldset">
        <label class="label" for="email">{{ t("convida.email") }}</label>
        <input
          id="email"
          v-model="camps.email"
          class="input w-full min-h-11"
          name="email"
          type="email"
          autocomplete="email"
          required
          :aria-invalid="Boolean(errorsCamp.email) || undefined"
          :aria-describedby="errorsCamp.email ? 'email-error' : undefined"
        />
        <p v-if="errorsCamp.email" id="email-error" class="text-error" role="alert">{{ errorsCamp.email }}</p>
      </fieldset>
      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
        <Icona nom="convida" /> {{ enviant ? t("convida.creant") : t("convida.crear") }}
      </button>
    </form>

    <section v-if="enllacComplet" class="card bg-base-100 shadow-sm mt-6" aria-labelledby="enllac-titol">
      <div class="card-body">
        <h2 id="enllac-titol" class="card-title">{{ t("convida.enllacTitol") }}</h2>
        <label class="sr-only" for="accept_url">{{ t("convida.enllacEtiqueta") }}</label>
        <input id="accept_url" class="input w-full min-h-11" :value="enllacComplet" readonly />
        <button class="btn btn-outline min-h-11" type="button" @click="copiarEnllac">
          <Icona nom="copia" /> {{ copiat ? t("convida.copiat") : t("convida.copia") }}
        </button>
      </div>
    </section>
  </main>
</template>
