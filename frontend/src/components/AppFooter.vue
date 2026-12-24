<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import EnllacInici from "./EnllacInici.vue";
import EnllacTutorial from "./EnllacTutorial.vue";
import { t } from "../i18n";

const anyPeu = computed(() => new Date().getFullYear());
</script>

<template>
  <footer class="mt-8 bg-neutral text-neutral-content">
    <div class="flex flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <EnllacInici
        class="inline-flex min-h-11 items-center gap-2 self-start rounded-field text-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content"
      />
      <div class="flex flex-col text-sm sm:items-end">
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
