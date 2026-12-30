<script setup lang="ts">
import Icona from "../components/Icona.vue";
import FinestresDisponibilitat from "../components/FinestresDisponibilitat.vue";
import { useCreaEspai } from "../composables/useCreaEspai";
import { t } from "../i18n";

const { camps, dies, errorsCamp, errorGlobal, enviant, enviar } = useCreaEspai();
</script>

<template>
  <main class="w-full max-w-5xl">
    <h1 class="titol-pantalla">{{ t("espais.nou.titol") }}</h1>
    <p class="mt-2 text-base-content/80">
      {{ t("espais.nou.descripcio") }}
    </p>

    <div v-if="errorGlobal" class="alert alert-error mt-6" role="alert">
      <span>{{ errorGlobal }}</span>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="enviar">
      <fieldset class="fieldset">
        <label class="label" for="name">{{ t("espais.camp.nom") }}</label>
        <input id="name" v-model="camps.name" class="input w-full min-h-11" name="name" autocomplete="off" required :aria-invalid="Boolean(errorsCamp.name) || undefined" :aria-describedby="errorsCamp.name ? 'name-error' : undefined" />
        <p v-if="errorsCamp.name" id="name-error" class="text-error" role="alert">{{ errorsCamp.name }}</p>
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="capacity">{{ t("espais.camp.aforament") }}</label>
        <input
          id="capacity"
          v-model="camps.capacity"
          class="input w-full min-h-11"
          name="capacity"
          type="number"
          min="1"
          step="1"
          required
          :aria-invalid="Boolean(errorsCamp.capacity) || undefined"
          :aria-describedby="errorsCamp.capacity ? 'capacity-error' : undefined"
        />
        <p v-if="errorsCamp.capacity" id="capacity-error" class="text-error" role="alert">{{ errorsCamp.capacity }}</p>
      </fieldset>

      <fieldset class="fieldset">
        <label class="label" for="equipment">{{ t("espais.camp.equipament") }}</label>
        <input id="equipment" v-model="camps.equipment" class="input w-full min-h-11" name="equipment" autocomplete="off" />
      </fieldset>

      <fieldset
        class="fieldset"
        :aria-invalid="Boolean(errorsCamp.windows) || undefined"
        :aria-describedby="errorsCamp.windows ? 'windows-error' : undefined"
      >
        <FinestresDisponibilitat v-model="dies" />
        <p v-if="errorsCamp.windows" id="windows-error" class="text-error" role="alert">{{ errorsCamp.windows }}</p>
      </fieldset>

      <button class="btn btn-primary min-h-11 w-full" type="submit" :disabled="enviant">
        <Icona nom="desa" /> {{ enviant ? t("espais.desant") : t("espais.nou.desa") }}
      </button>
    </form>
  </main>
</template>
