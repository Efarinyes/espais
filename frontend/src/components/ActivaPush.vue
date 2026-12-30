<script setup lang="ts">
import Icona from "./Icona.vue";
import { computed, onMounted } from "vue";

import { usePush } from "../composables/usePush";
import { t } from "../i18n";

const { estat, ocupat, error, inicialitzar, activar, desactivar } = usePush();

onMounted(() => {
  void inicialitzar();
});

const visible = computed(() => estat.value !== "carregant" && estat.value !== "desactivat-servidor");
</script>

<template>
  <section
    v-if="visible"
    class="card bg-base-100 shadow-sm"
    aria-labelledby="notificacions-dispositiu"
    data-activa-push
  >
    <div class="card-body gap-2">
      <h2 id="notificacions-dispositiu" class="card-title text-base">{{ t("push.titol") }}</h2>

      <template v-if="estat === 'actiu'">
        <p>{{ t("push.actiu") }}</p>
        <div class="card-actions">
          <button class="btn btn-outline min-h-11" type="button" :disabled="ocupat" @click="desactivar">
            <Icona nom="campana" /> {{ ocupat ? t("push.desactivant") : t("push.desactiva") }}
          </button>
        </div>
      </template>

      <template v-else-if="estat === 'inactiu'">
        <p>{{ t("push.inactiu") }}</p>
        <div class="card-actions">
          <button class="btn btn-primary min-h-11" type="button" :disabled="ocupat" @click="activar">
            <Icona nom="campana" /> {{ ocupat ? t("push.activant") : t("push.activa") }}
          </button>
        </div>
      </template>

      <p v-else-if="estat === 'bloquejat'">
        {{ t("push.bloquejat") }}
      </p>

      <p v-else-if="estat === 'cal-instalar'">
        {{ t("push.calInstalar") }}
      </p>

      <p v-else-if="estat === 'no-suportat'">
        {{ t("push.noSuportat") }}
      </p>

      <p v-if="error" class="text-error" role="alert">{{ error }}</p>
      <p class="text-sm text-base-content/70">
        {{ t("push.nota") }}
      </p>
    </div>
  </section>
</template>
