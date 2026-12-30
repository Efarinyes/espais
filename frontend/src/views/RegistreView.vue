<script setup lang="ts">
import Icona from "../components/Icona.vue";
import { RouterLink } from "vue-router";

import { useRegistre } from "../composables/useRegistre";
import { IDIOMES, NOM_IDIOMA, t } from "../i18n";

const { camps, idiomaEntitat, errorsCamp, errorGlobal, enviant, reenviant, pendent, missatge, lliurament, enviar, reenviar } =
  useRegistre();
</script>

<template>
  <main class="mx-auto w-full max-w-md px-4 py-6">
    <h1 class="titol-pantalla">{{ t("registre.titol") }}</h1>
    <p class="mt-2 text-base-content/80">
      {{ t("registre.descripcio") }}
    </p>

    <div v-if="errorGlobal" class="alert alert-error mt-6" role="alert">
      <span>{{ errorGlobal }}</span>
    </div>

    <template v-if="pendent">
      <div
        class="alert mt-6"
        :class="lliurament === 'sent' ? 'alert-success' : 'alert-warning'"
        role="status"
      >
        <span>{{ missatge }}</span>
      </div>
      <button class="btn btn-primary min-h-11 w-full mt-4" type="button" :disabled="reenviant" @click="reenviar">
        <Icona nom="correu" /> {{ reenviant ? t("camp.enviant") : t("registre.reenvia") }}
      </button>
      <p class="mt-6">
        <RouterLink class="link link-primary" to="/verificar"><Icona nom="comprova" /> {{ t("registre.teEnllac") }}</RouterLink>
      </p>
      <p class="mt-3">
        <RouterLink class="link link-primary" to="/iniciar-sessio"><Icona nom="entra" /> {{ t("registre.jaVerificat") }}</RouterLink>
      </p>
    </template>

    <form v-else class="mt-6 space-y-4" @submit.prevent="enviar">
      <fieldset class="fieldset">
        <label class="label" for="entity_name">{{ t("registre.nomEntitat") }}</label>
        <input
          id="entity_name"
          v-model="camps.entity_name"
          class="input w-full min-h-11"
          name="entity_name"
          autocomplete="organization"
          required
          :aria-invalid="Boolean(errorsCamp.entity_name) || undefined"
          :aria-describedby="errorsCamp.entity_name ? 'entity_name-error' : undefined"
        />
        <p v-if="errorsCamp.entity_name" id="entity_name-error" class="text-error" role="alert">{{ errorsCamp.entity_name }}</p>
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="typology">{{ t("registre.tipologia") }}</label>
        <input
          id="typology"
          v-model="camps.typology"
          class="input w-full min-h-11"
          name="typology"
          :placeholder="t('registre.tipologiaExemple')"
        />
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="responsible_name">{{ t("registre.nomResponsable") }}</label>
        <input
          id="responsible_name"
          v-model="camps.responsible_name"
          class="input w-full min-h-11"
          name="responsible_name"
          autocomplete="name"
          required
          :aria-invalid="Boolean(errorsCamp.responsible_name) || undefined"
          :aria-describedby="errorsCamp.responsible_name ? 'responsible_name-error' : undefined"
        />
        <p v-if="errorsCamp.responsible_name" id="responsible_name-error" class="text-error" role="alert">{{ errorsCamp.responsible_name }}</p>
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="email">{{ t("camp.email") }}</label>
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

      <fieldset class="fieldset">
        <label class="label" for="password">{{ t("camp.contrasenya") }}</label>
        <input
          id="password"
          v-model="camps.password"
          class="input w-full min-h-11"
          name="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
          :aria-invalid="Boolean(errorsCamp.password) || undefined"
          :aria-describedby="errorsCamp.password ? 'password-error' : undefined"
        />
        <p v-if="errorsCamp.password" id="password-error" class="text-error" role="alert">{{ errorsCamp.password }}</p>
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="locale">{{ t("registre.idioma") }}</label>
        <select id="locale" v-model="idiomaEntitat" class="select w-full min-h-11" name="locale" aria-describedby="locale-ajuda">
          <option v-for="codi in IDIOMES" :key="codi" :value="codi" :lang="codi">{{ NOM_IDIOMA[codi] }}</option>
        </select>
        <p id="locale-ajuda" class="text-sm text-base-content/70">{{ t("registre.idiomaAjuda") }}</p>
      </fieldset>

      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
        <Icona nom="convida" /> {{ enviant ? t("registre.registrant") : t("registre.registra") }}
      </button>
    </form>

    <p class="mt-6">
      <RouterLink class="link link-primary" to="/iniciar-sessio"><Icona nom="entra" /> {{ t("registre.jaTensCompte") }}</RouterLink>
    </p>
  </main>
</template>
