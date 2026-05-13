import axios, { AxiosInstance, AxiosRequestConfig } from "axios";

type BaseAPI = {
  baseURL: string;
  headers: { [key: string]: string };
  params: object;
};

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods":
    "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Requested-With",
  " X-Requested-With": "XMLHttpRequest",
  "Content-Type": "application/json; charset=utf-8",
};

export interface FetchResponse<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  currentPage: number; // 👈 indispensable pour la pagination fiable
}

class APIClient<T> {
  endpoint: string;
  baseAPI: BaseAPI;
  axiosInstance: AxiosInstance;

  constructor(endpoint: string, baseAPI: BaseAPI, token: string | null = null) {
    this.endpoint = endpoint;
    this.baseAPI = {
      ...baseAPI,
      headers: {
        ...baseAPI.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
    this.axiosInstance = axios.create(this.baseAPI);
    // 🔍 Log des appels API
    this.axiosInstance.interceptors.request.use((config) => {
      console.log(
        `📤 [${new Date().toISOString()}] Requête → ${config.method?.toUpperCase()} ${
          config.url
        }`,
      );
      return config;
    });

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (axios.isAxiosError(error) && error.response) {
          const data = error.response.data as unknown;

          let message = "Erreur inconnue";
          if (data) {
            if (typeof data === "string") {
              message = data;
            } else if (
              typeof data === "object" &&
              data !== null &&
              "error" in data &&
              typeof (data as Record<string, unknown>).error === "string"
            ) {
              message = (data as Record<string, unknown>).error as string;
            } else if (
              typeof data === "object" &&
              data !== null &&
              "message" in data &&
              typeof (data as Record<string, unknown>).message === "string"
            ) {
              message = (data as Record<string, unknown>).message as string;
            }
          }

          const err = new Error(message) as Error & {
            status?: number;
            details?: unknown;
          };
          err.status = error.response.status;
          err.details = data;

          return Promise.reject(err);
        }

        return Promise.reject(new Error(error.message || "Erreur inconnue"));
      },
    );
  }

  getAll = (config: AxiosRequestConfig) => {
    return this.axiosInstance
      .get<FetchResponse<T>>(this.endpoint, config)
      .then((res) => res.data);
  };

  getAllRaw = (config: AxiosRequestConfig) => {
    return this.axiosInstance
      .get<T[]>(this.endpoint, config)
      .then((res) => res.data);
  };

  get = (id: number | string) => {
    return this.axiosInstance
      .get<T>(`${this.endpoint}/${id}`)
      .then((res) => res.data);
  };

  getNoId = () => {
    return this.axiosInstance.get<T>(this.endpoint).then((res) => res.data);
  };

  post = (data: T) => {
    return this.axiosInstance
      .post<T>(this.endpoint, data, {
        headers: headers,
        withCredentials: false,
      })
      .then((res) => res.data);
  };

  // Permet de faire un POST arbitraire sur l'endpoint, sans body ou avec un body custom (ici undefined/{} par défaut)
  postRaw = (body?: unknown) => {
    return this.axiosInstance
      .post<T>(this.endpoint, body ?? {}, {
        headers: headers,
        withCredentials: false,
      })
      .then((res) => res.data);
  };

  put = (data: T) => {
    console.log(`🔍 Envoi de la requête PUT : ${this.endpoint}`, data);
    return this.axiosInstance
      .put<T>(this.endpoint, data, {
        headers: headers,
        withCredentials: false,
      })
      .then((res) => res.data);
  };

  patch = <U = T>(data: U) => {
    return this.axiosInstance
      .patch<U, { data: T }>(this.endpoint, data, {
        headers: { "Content-Type": "application/json" },
      })
      .then((res) => res.data);
  };

  delete = (id: number | string) => {
    return this.axiosInstance
      .delete(this.endpoint + "/" + id)
      .then((res) => res.data);
  };

  getCustom = <R>(
    config: AxiosRequestConfig,
    transformFn: (data: unknown) => R,
  ) => {
    return this.axiosInstance
      .get(this.endpoint, config)
      .then((response) => transformFn(response.data));
  };
}

export default APIClient;
