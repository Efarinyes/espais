<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterView } from "vue-router";

import AvisosPendents from "./AvisosPendents.vue";
import Icona from "./Icona.vue";
import TaulerMenu from "./TaulerMenu.vue";
import { useMenuMobil } from "../composables/useMenuMobil";
import { useSincronitzaPush } from "../composables/usePush";
import { t, tp } from "../i18n";
import { useAvisosStore } from "../stores/avisos";
import { useSessioStore } from "../stores/sessio";

const sessio = useSessioStore();
const avisos = useAvisosStore();
const { sincronitzar } = useSincronitzaPush();
const pendents = computed(() => (sessio.role === "coordinator" ? avisos.noLlegits : 0));
const etiquetaMenu = computed(() => {
  if (pendents.value === 0) {
    return t("menu.etiqueta", { entitat: sessio.entityName });
  }
  return tp("menu.etiquetaAmbAvisos", pendents.value, { entitat: sessio.entityName });
});

onMounted(() => {
  void sincronitzar();
});
const contingut = ref<HTMLElement | null>(null);
const boto = ref<HTMLButtonElement | null>(null);
const panell = ref<HTMLElement | null>(null);
const { obert, alternar, tancar } = useMenuMobil(contingut, boto, panell);
</script>

<template>
  <p v-if="!sessio.confirmada" class="px-4 py-6" role="status">{{ t("comu.verificantSessio") }}</p>
  <div v-else class="tauler-layout w-full lg:flex lg:items-start">
    <aside v-if="sessio.iniciada" class="tauler-layout__lateral">
      <div class="lg:hidden">
        <button
          ref="boto"
          class="tauler-layout__obre flex w-full min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start font-semibold"
          type="button"
          data-obre-menu
          :aria-expanded="obert"
          :aria-controls="obert ? 'menu-mobil' : undefined"
          :aria-label="etiquetaMenu"
          @click="alternar"
        >
          <span class="flex min-w-0 flex-col items-start">
            <span class="text-sm font-semibold">{{ t("menu.nom") }}</span>
            <span class="truncate">{{ sessio.entityName }}</span>
          </span>
          <span class="flex shrink-0 items-center gap-2">
            <span v-if="pendents > 0" class="badge badge-primary" data-pendents-menu aria-hidden="true">
              {{ pendents }}
            </span>
            <svg class="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
              />
            </svg>
          </span>
        </button>
      </div>
      <Transition name="calaix" :duration="180">
        <div v-if="obert" class="lg:hidden">
          <button
            class="calaix-fons fixed inset-0 z-40 bg-base-content/40"
            type="button"
            tabindex="-1"
            data-fons-menu
            :aria-label="t('menu.tancaMenu')"
            @click="tancar()"
          />
          <div
            id="menu-mobil"
            ref="panell"
            class="calaix-panell fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(300px,100%)] flex-col bg-base-100 shadow-lg"
            role="dialog"
            aria-modal="true"
            :aria-label="t('menu.nom')"
          >
            <div class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-base-content/10 px-4" data-capcalera-menu>
              <p class="min-w-0 truncate font-semibold">{{ sessio.entityName }}</p>
              <button class="btn btn-ghost min-h-11 shrink-0" type="button" data-tanca-menu @click="tancar()">
                <Icona nom="tanca" />{{ t("comu.tanca") }}
              </button>
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto" data-cos-menu>
              <TaulerMenu compacte />
            </div>
          </div>
        </div>
      </Transition>
      <div class="tauler-layout__menu hidden lg:block">
        <TaulerMenu />
      </div>
    </aside>
    <div ref="contingut" class="min-w-0 flex-1 outline-none" tabindex="-1" data-contingut :inert="obert ? true : undefined">
      <AvisosPendents />
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.tauler-layout {
  max-width: 1512px;
  margin-inline: auto;
  padding: 18px 16px 26px;
  gap: 34px;
}

.tauler-layout__lateral {
  min-width: 0;
  margin-bottom: 26px;
}

.tauler-layout__obre,
.tauler-layout__menu {
  border: 1px solid color-mix(in srgb, var(--color-base-content) 13%, transparent);
  border-radius: 12px;
  background: var(--color-raised);
  box-shadow: none;
}

.tauler-layout__menu {
  overflow: hidden;
}

.tauler-layout__obre {
  border-radius: 10px;
}

@media (min-width: 601px) {
  .tauler-layout {
    padding: 22px 20px 30px;
  }
}

@media (min-width: 1024px) {
  .tauler-layout {
    padding: 32px 36px 40px;
  }

  .tauler-layout__lateral {
    width: 230px;
    flex-shrink: 0;
    margin-bottom: 0;
  }
}

.calaix-enter-active .calaix-fons,
.calaix-leave-active .calaix-fons {
  transition: opacity 180ms ease;
}

.calaix-enter-from .calaix-fons,
.calaix-leave-to .calaix-fons {
  opacity: 0;
}

.calaix-enter-active .calaix-panell,
.calaix-leave-active .calaix-panell {
  transition: transform 180ms ease;
}

.calaix-enter-from .calaix-panell,
.calaix-leave-to .calaix-panell {
  transform: translateX(-100%);
}
</style>
