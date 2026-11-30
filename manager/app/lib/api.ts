import axios, { type AxiosInstance, type AxiosResponse } from "axios";

const STAFF_PORT = 4999;
const RUNTIME_PORT = 5000;

// TODO: tipar envelope quando staff.py e backend.py padronizarem message vs result
export interface ApiEnvelope<T = any> {
  message?: string;
  result?: string;
  details: T;
}

export interface ApiErrorOptions {
  status?: number;
  code?: string;
  details?: unknown;
  responseData?: unknown;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly details: unknown;
  readonly responseData?: unknown;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(
      message,
      options.cause !== undefined ? { cause: options.cause } : undefined
    );
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details ?? message;
    this.responseData = options.responseData;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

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

function formatDetailsMessage(details: unknown, fallback: string): string {
  if (typeof details === "string" && details.trim().length > 0) {
    return details;
  }
  if (details !== null && details !== undefined) {
    try {
      return JSON.stringify(details);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      if (isPlainRecord(response.data)) {
        const { message, result, details } = response.data;
        if (message === "error" || result === "error") {
          const errorMessage = formatDetailsMessage(
            details,
            "Erro retornado pela API."
          );
          throw new ApiError(errorMessage, {
            status: response.status,
            details,
            responseData: response.data,
          });
        }
      }
      return response;
    },
    (error: unknown) => {
      if (error instanceof ApiError) {
        return Promise.reject(error);
      }

      if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;
        const rawDetails = isPlainRecord(responseData)
          ? responseData.details
          : undefined;
        const fallback = error.message || "Erro de comunicação com o servidor.";
        const errorMessage = formatDetailsMessage(rawDetails, fallback);

        return Promise.reject(
          new ApiError(errorMessage, {
            status: error.response?.status,
            code: error.code,
            details: rawDetails ?? fallback,
            responseData,
            cause: error,
          })
        );
      }

      const fallback =
        error instanceof Error
          ? error.message
          : "Erro desconhecido na requisição.";
      return Promise.reject(
        new ApiError(fallback, { details: fallback, cause: error })
      );
    }
  );

  return instance;
}

export const staffApi: AxiosInstance = createApiClient(getStaffUrl);
export const runtimeApi: AxiosInstance = createApiClient(getRuntimeUrl);
