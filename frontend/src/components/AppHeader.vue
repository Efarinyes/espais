<script setup lang="ts">
import { RouterLink } from "vue-router";

import EnllacInici from "./EnllacInici.vue";
import EnllacTutorial from "./EnllacTutorial.vue";
import SelectorAparenca from "./SelectorAparenca.vue";
import { t } from "../i18n";
import { useSessioStore } from "../stores/sessio";

const sessio = useSessioStore();
</script>

<template>
  <header class="bg-base-100 shadow-sm">
    <div class="navbar">
      <div class="navbar-start min-w-0 flex-1">
        <EnllacInici class="btn btn-ghost text-2xl font-semibold min-h-11 shrink-0 gap-2 px-1.5" />
      </div>
      <div class="navbar-end gap-1">
        <EnllacTutorial class="btn btn-ghost min-h-11" />
        <div :class="sessio.iniciada ? '' : 'max-lg:hidden'">
          <SelectorAparenca />
        </div>
        <nav v-if="!sessio.iniciada" class="hidden flex-none lg:block" :aria-label="t('comu.accesAria')">
          <ul class="flex flex-wrap items-center justify-end gap-1">
            <li>
              <RouterLink class="btn btn-ghost min-h-11" to="/iniciar-sessio">{{ t("comu.inicia") }}</RouterLink>
            </li>
            <li>
              <RouterLink class="btn btn-primary min-h-11" to="/registre">{{ t("comu.registra") }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <nav v-if="!sessio.iniciada" class="flex flex-wrap gap-2 px-4 pb-3 lg:hidden" :aria-label="t('comu.accesMobilAria')">
      <RouterLink class="btn btn-ghost min-h-11 flex-1" to="/iniciar-sessio">{{ t("comu.inicia") }}</RouterLink>
      <RouterLink class="btn btn-primary min-h-11 flex-1" to="/registre">{{ t("comu.registra") }}</RouterLink>
    </nav>
  </header>
</template>
