<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import EnllacInici from "./EnllacInici.vue";
import EnllacTutorial from "./EnllacTutorial.vue";
import { t } from "../i18n";

const anyPeu = computed(() => new Date().getFullYear());
</script>

<template>
  <footer class="app-footer bg-neutral text-neutral-content">
    <div class="app-footer__contingut flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <EnllacInici
        peu
        class="self-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content"
      />
      <div class="app-footer__informacio flex flex-col sm:items-end">
        <p>{{ t("comu.peu", { any: anyPeu }) }}</p>
        <EnllacTutorial
          class="inline-flex min-h-11 items-center rounded-field underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content"
        />
        <RouterLink
          class="inline-flex min-h-11 items-center rounded-field underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content"
          to="/politica-de-cookies"
        >
          {{ t("comu.politicaCookies") }}
        </RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  margin-top: 24px;
}

.app-footer__contingut {
  max-width: 1512px;
  margin-inline: auto;
  padding: 25px 36px;
}

.app-footer__informacio {
  font-size: 11px;
}

@media (max-width: 600px) {
  .app-footer__contingut {
    padding: 24px 20px;
  }
}
</style>
