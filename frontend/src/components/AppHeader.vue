<script setup lang="ts">
import { RouterLink } from "vue-router";

import EnllacInici from "./EnllacInici.vue";
import EnllacTutorial from "./EnllacTutorial.vue";
import Icona from "./Icona.vue";
import SelectorAparenca from "./SelectorAparenca.vue";
import { t } from "../i18n";
import { useSessioStore } from "../stores/sessio";

const sessio = useSessioStore();
</script>

<template>
  <header class="app-header">
    <div class="navbar app-header__barra">
      <div class="navbar-start min-w-0 flex-1">
        <EnllacInici />
      </div>
      <div class="navbar-end app-header__accions">
        <EnllacTutorial class="btn btn-ghost app-header__tutorial" />
        <div :class="sessio.iniciada ? '' : 'max-lg:hidden'">
          <SelectorAparenca />
        </div>
        <nav v-if="!sessio.iniciada" class="hidden flex-none lg:block" :aria-label="t('comu.accesAria')">
          <ul class="flex flex-wrap items-center justify-end gap-1">
            <li>
              <RouterLink class="btn btn-ghost min-h-11" to="/iniciar-sessio"><Icona nom="entra" />{{ t("comu.inicia") }}</RouterLink>
            </li>
            <li>
              <RouterLink class="btn btn-primary min-h-11" to="/registre"><Icona nom="usuari" />{{ t("comu.registra") }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <nav v-if="!sessio.iniciada" class="app-header__acces flex flex-wrap gap-2 px-4 pb-3 lg:hidden" :aria-label="t('comu.accesMobilAria')">
      <RouterLink class="btn btn-ghost min-h-11 flex-1" to="/iniciar-sessio"><Icona nom="entra" />{{ t("comu.inicia") }}</RouterLink>
      <RouterLink class="btn btn-primary min-h-11 flex-1" to="/registre"><Icona nom="usuari" />{{ t("comu.registra") }}</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-raised);
  border-bottom: 1px solid color-mix(in srgb, var(--color-base-content) 13%, transparent);
}

.app-header__barra {
  max-width: 1512px;
  min-height: 80px;
  margin-inline: auto;
  padding: 16px 36px;
}

.app-header__accions {
  width: auto;
  flex: none;
  gap: 18px;
}

.app-header__tutorial {
  min-height: 44px;
  padding-inline: 8px;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 500;
}

.app-header__acces {
  max-width: 1512px;
  margin-inline: auto;
}

@media (max-width: 1023px) {
  .app-header__barra {
    min-height: 72px;
    padding: 12px 20px;
  }
}

@media (max-width: 600px) {
  .app-header__barra {
    padding: 12px 16px;
  }

  .app-header__accions {
    gap: 7px;
  }

  .app-header__tutorial {
    padding-inline: 6px;
    font-size: 11px;
  }
}

@media (max-width: 374px) {
  .app-header__barra {
    flex-wrap: wrap;
    gap: 4px;
  }
}
</style>
