import axios, { type AxiosInstance } from "axios";

const STAFF_PORT = 4999;
const RUNTIME_PORT = 5000;

function trimTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, "");
}

function resolveFallbackUrl(port: number): string {
  if (typeof window === "undefined") {
    return `http://localhost:${port}`;
  }

  const hostname = window.location.hostname;
  const formattedHost =
    hostname.includes(":") && !hostname.startsWith("[")
      ? `[${hostname}]`
      : hostname;

  return `http://${formattedHost}:${port}`;
}

export function getStaffUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return trimTrailingSlashes(envUrl);
  }
  // staff.py escuta só em 127.0.0.1 e a gestão roda na máquina do professor:
  // fallback fixo em localhost. Para usar a gestão de outro computador, defina
  // NEXT_PUBLIC_API_URL (e suba o staff.py com host 0.0.0.0).
  return `http://localhost:${STAFF_PORT}`;
}

export function getRuntimeUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_RUNTIME_API_URL?.trim();
  if (envUrl) {
    return trimTrailingSlashes(envUrl);
  }
  return resolveFallbackUrl(RUNTIME_PORT);
}

export function imagemUrl(nome: string): string {
  return `${getStaffUrl()}/imagem/${encodeURIComponent(nome)}`;
}

function createApiClient(getBaseUrl: () => string): AxiosInstance {
  const instance = axios.create();

  // Resolve baseURL em tempo de execução no cliente (nunca fixado na importação)
  instance.interceptors.request.use((config) => {
    if (!config.baseURL) {
      config.baseURL = getBaseUrl();
    }
    return config;
  });

  return instance;
}

export const staffApi: AxiosInstance = createApiClient(getStaffUrl);
export const runtimeApi: AxiosInstance = createApiClient(getRuntimeUrl);
