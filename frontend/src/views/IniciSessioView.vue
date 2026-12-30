<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { RouterLink } from "vue-router";

import { useIniciSessio } from "../composables/useIniciSessio";
import { t } from "../i18n";

const {
  camps,
  errorsCamp,
  errorGlobal,
  calVerificar,
  calTornar,
  enviant,
  pas,
  codiRebut,
  horaCaducitat,
  enviar,
  verificar,
  tornar,
} = useIniciSessio();
</script>

<template>
  <main class="mx-auto w-full max-w-md px-4 py-6">
    <h1 class="titol-pantalla">{{ t("login.titol") }}</h1>
    <p v-if="pas === 'credencials'" class="mt-2 text-base-content/80">
      {{ t("login.descripcio") }}
    </p>
    <p v-else class="mt-2 text-base-content/80">
      {{ t("login.descripcioCodi") }}
    </p>

    <div v-if="errorGlobal" class="alert alert-error mt-6" role="alert">
      <span>{{ errorGlobal }}</span>
    </div>
    <p v-if="calVerificar" class="mt-4">
      <RouterLink class="link link-primary" to="/verificar"><Icona nom="correu" /> {{ t("login.reenviaVerificacio") }}</RouterLink>
    </p>

    <form v-if="pas === 'credencials'" class="mt-6 space-y-4" @submit.prevent="enviar">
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

      <fieldset class="fieldset">
        <label class="label" for="password">{{ t("camp.contrasenya") }}</label>
        <input
          id="password"
          v-model="camps.password"
          class="input w-full min-h-11"
          name="password"
          type="password"
          autocomplete="current-password"
          required
          :aria-invalid="Boolean(errorsCamp.password) || undefined"
          :aria-describedby="errorsCamp.password ? 'password-error' : undefined"
        />
        <p v-if="errorsCamp.password" id="password-error" class="text-error" role="alert">{{ errorsCamp.password }}</p>
      </fieldset>

      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
        <Icona nom="entra" /> {{ enviant ? t("login.entrant") : t("login.entra") }}
      </button>
    </form>

    <form v-else class="mt-6 space-y-4" @submit.prevent="verificar">
      <p class="text-sm text-base-content/80">{{ t("login.codiRebut") }}</p>
      <p id="codi-rebut" class="font-mono text-2xl tracking-widest" aria-live="polite">
        {{ codiRebut || t("login.esperantCodi") }}
      </p>
      <p v-if="horaCaducitat">{{ t("login.caducaA", { hora: horaCaducitat }) }}</p>

      <fieldset class="fieldset">
        <label class="label" for="codi">{{ t("camp.codi") }}</label>
        <input
          id="codi"
          v-model="camps.codi"
          class="input w-full min-h-11"
          name="codi"
          type="text"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="6"
          :disabled="calTornar"
          :aria-invalid="Boolean(errorsCamp.codi) || undefined"
          :aria-describedby="errorsCamp.codi ? 'codi-error' : undefined"
        />
        <p v-if="errorsCamp.codi" id="codi-error" class="text-error" role="alert">{{ errorsCamp.codi }}</p>
      </fieldset>

      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant || !codiRebut || calTornar">
        <Icona nom="comprova" /> {{ enviant ? t("login.verificant") : t("login.verifica") }}
      </button>
      <button class="btn btn-ghost min-h-11 w-full" type="button" @click="tornar"><Icona nom="enrere" /> {{ t("login.tornaComencar") }}</button>
    </form>

    <template v-if="pas === 'credencials'">
      <p class="mt-6">
        <RouterLink class="link link-primary" to="/recuperar"><Icona nom="clau" /> {{ t("login.oblidada") }}</RouterLink>
      </p>
      <p class="mt-3">
        <RouterLink class="link link-primary" to="/registre"><Icona nom="convida" /> {{ t("login.registraNova") }}</RouterLink>
      </p>
    </template>
  </main>
</template>
