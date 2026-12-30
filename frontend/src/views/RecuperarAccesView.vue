<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { RouterLink } from "vue-router";

import { useRecuperarAcces } from "../composables/useRecuperarAcces";
import { t } from "../i18n";

const {
  camps,
  errorsCamp,
  pas,
  missatge,
  errorGlobal,
  enllacInvalid,
  enviant,
  demanar,
  confirmar,
  demanarEnllacNou,
} = useRecuperarAcces();
</script>

<template>
  <main class="mx-auto w-full max-w-md px-4 py-6">
    <h1 class="titol-pantalla">{{ t("recuperar.titol") }}</h1>
    <p v-if="pas === 'contrasenya' && !enllacInvalid" class="mt-2 text-base-content/80">
      {{ t("recuperar.descripcioNova") }}
    </p>
    <p v-else-if="pas === 'demanar'" class="mt-2 text-base-content/80">
      {{ t("recuperar.descripcioDemanar") }}
    </p>

    <div v-if="errorGlobal" class="alert alert-error mt-6" role="alert">
      <span>{{ errorGlobal }}</span>
    </div>
    <button
      v-if="enllacInvalid && pas === 'contrasenya'"
      class="btn btn-primary min-h-11 w-full mt-4"
      type="button"
      @click="demanarEnllacNou"
    >
      <Icona nom="correu" /> {{ t("recuperar.enllacNou") }}
    </button>

    <template v-if="pas === 'fet'">
      <div class="alert alert-success mt-6" role="status">
        <span>{{ missatge }}</span>
      </div>
      <RouterLink class="btn btn-primary min-h-11 w-full mt-4" to="/iniciar-sessio"><Icona nom="entra" /> {{ t("comu.inicia") }}</RouterLink>
    </template>

    <template v-else>
      <div v-if="missatge" class="alert alert-info mt-6" role="status">
        <span>{{ missatge }}</span>
      </div>

      <form
        v-if="pas === 'contrasenya' && !enllacInvalid"
        class="mt-6 space-y-4"
        @submit.prevent="confirmar"
      >
        <fieldset class="fieldset">
          <label class="label" for="password">{{ t("recuperar.contrasenyaNova") }}</label>
          <input
            id="password"
            v-model="camps.password"
            class="input w-full min-h-11"
            name="password"
            type="password"
            autocomplete="new-password"
            required
            :aria-invalid="Boolean(errorsCamp.password) || undefined"
            :aria-describedby="errorsCamp.password ? 'password-error' : undefined"
          />
          <p v-if="errorsCamp.password" id="password-error" class="text-error" role="alert">
            {{ errorsCamp.password }}
          </p>
        </fieldset>
        <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
          <Icona nom="desa" /> {{ enviant ? t("recuperar.desant") : t("recuperar.desa") }}
        </button>
      </form>

      <form v-if="pas === 'demanar'" class="mt-6 space-y-4" @submit.prevent="demanar">
        <fieldset class="fieldset">
          <label class="label" for="email">{{ t("camp.email") }}</label>
          <input
            id="email"
            v-model="camps.email"
            class="input w-full min-h-11"
            name="email"
            type="email"
            autocomplete="username"
            required
            :aria-invalid="Boolean(errorsCamp.email) || undefined"
            :aria-describedby="errorsCamp.email ? 'email-error' : undefined"
          />
          <p v-if="errorsCamp.email" id="email-error" class="text-error" role="alert">{{ errorsCamp.email }}</p>
        </fieldset>
        <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
          <Icona nom="correu" /> {{ enviant ? t("camp.enviant") : t("recuperar.envia") }}
        </button>
      </form>

      <p class="mt-6">
        <RouterLink class="link link-primary" to="/iniciar-sessio"><Icona nom="enrere" /> {{ t("recuperar.tornaLogin") }}</RouterLink>
      </p>
    </template>
  </main>
</template>
