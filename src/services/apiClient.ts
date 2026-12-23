import axios, { AxiosError } from "axios";

/**
 * Shared error shape for API failures. Feature API modules can use this to
 * show a useful message without depending on Axios internals.
 */
export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, options: { status?: number; code?: string; details?: unknown } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

const defaultApiBaseUrl =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:3000/api/v1`
    : "http://localhost:3000/api/v1";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (error instanceof AxiosError) {
      const responseData = error.response?.data as
        | { message?: unknown; error?: unknown }
        | undefined;
      const serverMessage =
        (typeof responseData?.message === "string" && responseData.message) ||
        (typeof responseData?.error === "string" && responseData.error);

      return Promise.reject(
        new ApiError(
          serverMessage || error.message || "The request could not be completed.",
          {
            status: error.response?.status,
            code: error.code,
            details: error.response?.data,
          },
        ),
      );
    }

    return Promise.reject(new ApiError("An unexpected API error occurred."));
  },
);

export default apiClient;
