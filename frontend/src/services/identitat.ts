import { inject, type InjectionKey } from "vue";

import { fetchApi } from "./http";

export type RolSessio = "responsible" | "coordinator";

export type SessioDto = {
  token: string;
  entity_id: string;
  user_id: string;
  membership_id?: string;
  role: RolSessio;
  entity_name: string;
  user_name: string;
  typology: string | null;
  palette?: string;
  locale?: string;
};

export type RegistreInput = {
  entity_name: string;
  typology: string;
  responsible_name: string;
  email: string;
  password: string;
  locale?: string;
};

export type LliuramentVerificacio = "sent" | "unavailable" | "failed";

export type RegistreResultat = {
  detall: string;
  lliurament: LliuramentVerificacio;
};

export type LliuramentInvitacio = "sent" | "unavailable" | "failed";

export type InvitacioDto = {
  email: string;
  accept_url: string;
  expires_at: string;
  delivery: LliuramentInvitacio;
};

export type InvitacioPreviewDto = {
  email: string;
  entity_name: string;
  locale?: string;
};

export type CoordinadorDto = {
  id: string;
  name: string;
};

export type RepteSessio = {
  challenge_id: string;
  expires_at: string;
};

export type IdentityApi = {
  registrar(input: RegistreInput): Promise<RegistreResultat>;
  demanarCodiDeSessio(email: string, password: string, channel: string): Promise<RepteSessio>;
  confirmarCodiDeSessio(challengeId: string, code: string, channel: string): Promise<SessioDto>;
  obtenirSessio(token: string): Promise<Omit<SessioDto, "token">>;
  actualitzarPaleta(token: string, palette: string): Promise<{ palette: string }>;
  actualitzarIdioma(token: string, locale: string): Promise<{ locale: string }>;
  llistarCoordinadors(token: string): Promise<CoordinadorDto[]>;
  convidarCoordinador(token: string, email: string): Promise<InvitacioDto>;
  obtenirInvitacio(inviteToken: string): Promise<InvitacioPreviewDto>;
  acceptarInvitacio(inviteToken: string, name: string, password: string): Promise<SessioDto>;
  tancarSessio(token: string): Promise<void>;
  demanarRecuperacio(email: string): Promise<{ detall: string }>;
  confirmarRecuperacio(token: string, password: string): Promise<{ detall: string }>;
  demanarVerificacio(email: string): Promise<{ detall: string }>;
  confirmarVerificacio(token: string): Promise<{ detall: string }>;
};

export const identityApiKey: InjectionKey<IdentityApi> = Symbol("identityApi");

export function requireIdentityApi(): IdentityApi {
  const api = inject(identityApiKey);
  if (!api) {
    throw new Error("cal IdentityApi");
  }
  return api;
}

export function createIdentityApi(baseUrl = ""): IdentityApi {
  return {
    async registrar(input) {
      return fetchApi<RegistreResultat>(`${baseUrl}/registre`, {
        method: "POST",
        body: JSON.stringify({
          entity_name: input.entity_name,
          typology: input.typology || null,
          responsible_name: input.responsible_name,
          email: input.email,
          password: input.password,
          ...(input.locale ? { locale: input.locale } : {}),
        }),
      });
    },

    async demanarCodiDeSessio(email, password, channel) {
      return fetchApi<RepteSessio>(`${baseUrl}/sessio`, {
        method: "POST",
        body: JSON.stringify({ email, password, channel }),
      });
    },

    async confirmarCodiDeSessio(challengeId, code, channel) {
      return fetchApi<SessioDto>(`${baseUrl}/sessio/verificacio`, {
        method: "POST",
        body: JSON.stringify({ challenge_id: challengeId, code, channel }),
      });
    },

    async obtenirSessio(token) {
      return fetchApi<Omit<SessioDto, "token">>(`${baseUrl}/sessio`, { token });
    },

    async actualitzarPaleta(token, palette) {
      return fetchApi<{ palette: string }>(`${baseUrl}/entitat/paleta`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ palette }),
      });
    },

    async actualitzarIdioma(token, locale) {
      return fetchApi<{ locale: string }>(`${baseUrl}/entitat/idioma`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ locale }),
      });
    },

    async llistarCoordinadors(token) {
      return fetchApi<CoordinadorDto[]>(`${baseUrl}/entitat/coordinadors`, { token });
    },

    async convidarCoordinador(token, email) {
      return fetchApi<InvitacioDto>(`${baseUrl}/invitacions`, {
        method: "POST",
        token,
        body: JSON.stringify({ email }),
      });
    },

    async obtenirInvitacio(inviteToken) {
      return fetchApi<InvitacioPreviewDto>(`${baseUrl}/invitacions/${inviteToken}`);
    },

    async acceptarInvitacio(inviteToken, name, password) {
      return fetchApi<SessioDto>(`${baseUrl}/invitacions/${inviteToken}/acceptar`, {
        method: "POST",
        body: JSON.stringify({ name, password }),
      });
    },

    async tancarSessio(token) {
      await fetchApi<void>(`${baseUrl}/sessio/tancament`, { method: "POST", token });
    },

    async demanarRecuperacio(email) {
      return fetchApi<{ detall: string }>(`${baseUrl}/recuperacio`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    },

    async confirmarRecuperacio(token, password) {
      return fetchApi<{ detall: string }>(`${baseUrl}/recuperacio/confirmacio`, {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
    },

    async demanarVerificacio(email) {
      return fetchApi<{ detall: string }>(`${baseUrl}/registre/verificacio`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    },

    async confirmarVerificacio(token) {
      return fetchApi<{ detall: string }>(`${baseUrl}/registre/verificacio/confirmacio`, {
        method: "POST",
        body: JSON.stringify({ token }),
      });
    },
  };
}
