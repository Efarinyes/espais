<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";

import EnllacTutorial from "./EnllacTutorial.vue";
import Icona from "./Icona.vue";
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
  <div class="tauler-menu">
    <div v-if="!compacte" class="tauler-menu__identitat">
      <p class="tauler-menu__etiqueta">{{ t("menu.entitat") }}</p>
      <p class="tauler-menu__entitat">{{ sessio.entityName }}</p>
      <p class="tauler-menu__salutacio tauler-menu__salutacio--separada">
        <span class="tauler-menu__hola">{{ t("menu.hola") }}</span>
        <span class="tauler-menu__persona">{{ sessio.userName }}</span>
      </p>
    </div>
    <div v-else class="tauler-menu__identitat tauler-menu__identitat--compacta">
      <p class="tauler-menu__salutacio">
        <span class="tauler-menu__hola">{{ t("menu.hola") }}</span>
        <span class="tauler-menu__persona">{{ sessio.userName }}</span>
      </p>
    </div>
    <nav class="tauler-menu__navegacio" :aria-label="t('menu.navegacio')">
      <ul class="tauler-menu__grup menu w-full">
        <li>
          <RouterLink class="min-h-11" to="/espais" :aria-current="esEspais ? 'page' : undefined">
            <Icona nom="espais" />{{ t("menu.espais") }}
          </RouterLink>
        </li>
        <li>
          <RouterLink class="min-h-11" to="/calendari" :aria-current="esCalendari ? 'page' : undefined">
            <Icona nom="calendari" />{{ t("menu.calendari") }}
          </RouterLink>
        </li>
        <li v-if="veuAvisosEnviats">
          <RouterLink
            class="min-h-11"
            to="/avisos-enviats"
            :aria-current="esAvisosEnviats ? 'page' : undefined"
          >
            <Icona nom="correu" />{{ t("menu.avisosEnviats") }}
          </RouterLink>
        </li>
        <li v-if="veuAvisos">
          <RouterLink class="min-h-11" to="/avisos" :aria-current="esAvisos ? 'page' : undefined">
            <Icona nom="campana" />{{ t("menu.avisos") }}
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
          <EnllacTutorial class="min-h-11"><Icona nom="ajuda" />{{ t("comu.tutorial") }}</EnllacTutorial>
        </li>
      </ul>
      <div v-if="veuAdministracio" class="tauler-menu__administracio">
        <p
          id="grup-administracio"
          class="tauler-menu__titol-grup flex items-center gap-2 font-semibold uppercase"
        >
          <span class="tauler-menu__indicador" aria-hidden="true" />
          {{ t("menu.administracio") }}
        </p>
        <ul class="tauler-menu__grup menu w-full" aria-labelledby="grup-administracio">
          <li v-if="veuEstadistiques">
            <RouterLink
              class="min-h-11"
              to="/analisi"
              :aria-current="esEstadistiques ? 'page' : undefined"
            >
              <Icona nom="estadistiques" />{{ t("menu.estadistiques") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/coordinadors/convidar"
              :aria-current="esConvida ? 'page' : undefined"
            >
              <Icona nom="convida" />{{ t("menu.convida") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/entitat/colors"
              :aria-current="esColors ? 'page' : undefined"
            >
              <Icona nom="colors" />{{ t("menu.colors") }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              class="min-h-11"
              to="/entitat/idioma"
              :aria-current="esIdiomaEntitat ? 'page' : undefined"
            >
              <Icona nom="idioma" />{{ t("menu.idioma") }}
            </RouterLink>
          </li>
        </ul>
      </div>
      <ul class="tauler-menu__grup tauler-menu__sortida menu w-full">
        <li>
          <button class="min-h-11 text-error" type="button" :disabled="tancant" @click="sortir"><Icona nom="surt" />{{ t("menu.surt") }}</button>
          <p v-if="errorTancament" class="px-4 py-2 text-sm text-error" role="status">{{ errorTancament }}</p>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.tauler-menu {
  color: var(--color-base-content);
}

.tauler-menu__identitat {
  padding: 24px 20px 20px;
  overflow-wrap: anywhere;
}

.tauler-menu__identitat--compacta {
  padding: 12px 20px 20px;
}

.tauler-menu__etiqueta {
  color: var(--color-muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.6px;
  text-transform: uppercase;
}

.tauler-menu__entitat {
  margin-top: 7px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.25px;
  line-height: 1.5;
}

.tauler-menu__salutacio {
  font-size: 13px;
  line-height: 1.4;
}

.tauler-menu__salutacio--separada {
  padding-top: 14px;
  margin-top: 16px;
  border-top: 1px solid color-mix(in srgb, var(--color-base-content) 8%, transparent);
}

.tauler-menu__hola {
  color: var(--color-muted);
  font-size: 12px;
}

.tauler-menu__persona {
  display: block;
  margin-top: 2px;
  font-weight: 500;
}

.tauler-menu__navegacio,
.tauler-menu__administracio,
.tauler-menu__sortida {
  border-top: 1px solid color-mix(in srgb, var(--color-base-content) 13%, transparent);
}

.tauler-menu__grup {
  gap: 3px;
  padding: 10px;
}

.tauler-menu__grup a,
.tauler-menu__grup button {
  min-height: 44px;
  gap: 9px;
  padding: 11px 12px;
  border-radius: 8px;
  color: var(--color-muted);
  font-size: 14px;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.tauler-menu__grup a:hover,
.tauler-menu__grup button:hover {
  background: color-mix(in srgb, var(--color-primary) 8%, var(--color-raised));
  color: var(--color-heading);
}

.tauler-menu__grup a[aria-current="page"] {
  background: color-mix(in srgb, var(--color-primary) 8%, var(--color-raised));
  color: var(--color-heading);
  font-weight: 600;
  box-shadow: inset 3px 0 0 var(--color-primary);
}

.tauler-menu__grup a:focus-visible,
.tauler-menu__grup button:focus-visible {
  outline: 2px solid var(--color-heading);
  outline-offset: -2px;
}

.tauler-menu__titol-grup {
  padding: 19px 22px 4px;
  color: var(--color-muted);
  font-size: 9px;
  letter-spacing: 1.7px;
}

.tauler-menu__indicador {
  width: 3px;
  height: 12px;
  flex-shrink: 0;
  border-radius: 3px;
  background: var(--color-primary);
  opacity: 0.65;
}

.tauler-menu__sortida button {
  color: var(--color-error);
}

@media (min-width: 1024px) {
  .tauler-menu__grup a,
  .tauler-menu__grup button {
    font-size: 13px;
  }
}
</style>
