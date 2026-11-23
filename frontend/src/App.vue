<script setup lang="ts">
import { RouterView } from "vue-router";

import AppFooter from "./components/AppFooter.vue";
import AppHeader from "./components/AppHeader.vue";
import InstalacioApp from "./components/InstalacioApp.vue";
import { useSincronitzaSessio } from "./composables/useSincronitzaSessio";
import { t } from "./i18n";

useSincronitzaSessio();
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <a class="skip-link" href="#contingut">{{ t("comu.saltaAlContingut") }}</a>
    <AppHeader />
    <InstalacioApp />
    <div id="contingut" class="flex-1">
      <RouterView />
    </div>
    <AppFooter />
  </div>
</template>
