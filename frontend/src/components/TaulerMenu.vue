<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";

import EnllacTutorial from "./EnllacTutorial.vue";
import { potAccedir } from "../autoritzacio";
import { t } from "../i18n";
import { useComptadorAvisos } from "../composables/useAvisos";
import { cancelaPushAlSortir } from "../composables/usePush";
import { requireIdentityApi } from "../services/identitat";
import { navegadorPushKey, pushApiKey } from "../services/push";
import { useSessioStore } from "../stores/sessio";

defineProps<{
  compacte?: boolean;
}>();

const sessio = useSessioStore();
const identitat = requireIdentityApi();
const ruta = useRoute();
const router = useRouter();
const { noLlegits } = useComptadorAvisos();
const pushApi = inject(pushApiKey, null);
const navegadorPush = inject(navegadorPushKey, null);
const tancant = ref(false);
const errorTancament = ref("");

const veuEstadistiques = computed(() => potAccedir("analisi", sessio.role));
const veuAvisos = computed(() => potAccedir("avisos", sessio.role));
const veuAvisosEnviats = computed(() => potAccedir("avisos-enviats", sessio.role));
const veuAdministracio = computed(() => potAccedir("convidar-coordinador", sessio.role));
const esEspais = computed(() => ruta.path.startsWith("/espais"));
const esIdiomaEntitat = computed(() => ruta.path.startsWith("/entitat/idioma"));
const esColors = computed(() => ruta.path.startsWith("/entitat/colors"));
const esConvida = computed(() => ruta.path.startsWith("/coordinadors/convidar"));
const esEstadistiques = computed(() => ruta.path.startsWith("/analisi"));
const esCalendari = computed(() => ruta.path.startsWith("/calendari"));
const esAvisos = computed(() => ruta.path === "/avisos");
const esAvisosEnviats = computed(() => ruta.path.startsWith("/avisos-enviats"));

async function sortir() {
  if (tancant.value) {
    return;
  }
  errorTancament.value = "";
  tancant.value = true;
  if (sessio.role === "coordinator") {
    await cancelaPushAlSortir(sessio.token, pushApi, navegadorPush);
  }
  try {
    await identitat.tancarSessio(sessio.token);
  } catch {
    errorTancament.value = t("menu.errorTancament");
    tancant.value = false;
    return;
  }
  sessio.sortir();
  tancant.value = false;
  await router.push({ name: "inici" });
}
</script>

<template>
  <div>
    <div v-if="!compacte" class="px-4 pt-4">
      <p class="text-sm font-medium uppercase tracking-wide text-base-content/55">{{ t("menu.entitat") }}</p>
      <p class="mt-1 text-lg font-semibold leading-snug">{{ sessio.entityName }}</p>
      <p class="mt-5 leading-snug">
        <span class="text-sm text-base-content/70">{{ t("menu.hola") }}</span>
        <span class="mt-0.5 block font-medium">{{ sessio.userName }}</span>
      </p>
    </div>
    <div v-else class="px-4 pt-2">
      <p class="leading-snug">
        <span class="text-sm text-base-content/70">{{ t("menu.hola") }}</span>
        <span class="mt-0.5 block font-medium">{{ sessio.userName }}</span>
      </p>
    </div>
    <nav class="mt-4 border-t border-base-content/10" :aria-label="t('menu.navegacio')">
      <ul class="menu w-full p-2">
        <li>
          <RouterLink class="min-h-11" to="/espais" :aria-current="esEspais ? 'page' : undefined">
            {{ t("menu.espais") }}
          </RouterLink>
        </li>
        <li>
          <RouterLink class="min-h-11" to="/calendari" :aria-current="esCalendari ? 'page' : undefined">
            {{ t("menu.calendari") }}
          </RouterLink>
        </li>
        <li v-if="veuAvisosEnviats">
          <RouterLink
            class="min-h-11"
            to="/avisos-enviats"
            :aria-current="esAvisosEnviats ? 'page' : undefined"
          >
            {{ t("menu.avisosEnviats") }}
          </RouterLink>
        </li>
        <li v-if="veuAvisos">
          <RouterLink class="min-h-11" to="/avisos" :aria-current="esAvisos ? 'page' : undefined">
            {{ t("menu.avisos") }}
            <span
              v-if="noLlegits > 0"
              class="badge badge-primary"
              :aria-label="t('menu.noLlegits', { n: noLlegits })"
            >
              {{ noLlegits }}
            </span>
          </RouterLink>
        </li>
        <li>
          <EnllacTutorial class="min-h-11" />
        </li>
      </ul>
      <div v-if="veuAdministracio" class="border-t border-base-content/20">
        <p
          id="grup-administracio"
          class="flex items-center gap-2 px-4 pt-4 text-sm font-semibold uppercase tracking-wide text-primary"
        >
          <span class="h-4 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          {{ t("menu.administracio") }}
        </p>
        <ul class="menu w-full p-2" aria-labelledby="grup-administracio">
          <li v-if="veuEstadistiques">
            <RouterLink
              class="min-h-11"
              to="/analisi"
              :aria-current="esEstadistiques ? 'page' : undefined"
            >
              {{ t("menu.estadistiques") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/coordinadors/convidar"
              :aria-current="esConvida ? 'page' : undefined"
            >
              {{ t("menu.convida") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/entitat/colors"
              :aria-current="esColors ? 'page' : undefined"
            >
              {{ t("menu.colors") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/entitat/idioma"
              :aria-current="esIdiomaEntitat ? 'page' : undefined"
            >
              {{ t("menu.idioma") }}
            </RouterLink>
          </li>
        </ul>
      </div>
      <ul class="menu w-full border-t border-base-content/20 p-2">
        <li>
          <button class="min-h-11 text-error" type="button" :disabled="tancant" @click="sortir">{{ t("menu.surt") }}</button>
          <p v-if="errorTancament" class="px-4 py-2 text-sm text-error" role="status">{{ errorTancament }}</p>
        </li>
      </ul>
    </nav>
  </div>
</template>
