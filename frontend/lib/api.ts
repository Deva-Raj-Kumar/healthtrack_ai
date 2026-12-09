import type {
  HealthResponse,
  PredictionHistoryResponse,
  PredictionRequest,
  PredictionResponse,
  SymptomListResponse,
} from "@/types/prediction";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:8000";

export const LATEST_PREDICTION_STORAGE_KEY = "healthtrack_latest_prediction";

export class ApiClientError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError("Unable to predict conditions at this time", 0);
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const detail =
      typeof body === "object" &&
      body !== null &&
      "detail" in body &&
      typeof (body as { detail: unknown }).detail === "string"
        ? (body as { detail: string }).detail
        : "Unable to predict conditions at this time";
    throw new ApiClientError(detail, response.status);
  }

  return body as T;
}

export function formatSymptomLabel(symptom: string): string {
  return symptom
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function getHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/api/v1/health");
}

export async function getSymptoms(search?: string): Promise<SymptomListResponse> {
  const query = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
  return requestJson<SymptomListResponse>(`/api/v1/symptoms${query}`);
}

export async function createPrediction(
  payload: PredictionRequest
): Promise<PredictionResponse> {
  if (!payload.symptoms || payload.symptoms.length === 0) {
    throw new ApiClientError("Please enter at least one symptom", 422);
  }

  const result = await requestJson<PredictionResponse>("/api/v1/predictions", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!result.predicted_conditions || result.predicted_conditions.length === 0) {
    throw new ApiClientError("Unable to predict conditions at this time", 500);
  }

  return result;
}

export async function getPredictionHistory(
  limit = 20,
  offset = 0
): Promise<PredictionHistoryResponse> {
  return requestJson<PredictionHistoryResponse>(
    `/api/v1/predictions?limit=${limit}&offset=${offset}`
  );
}

export async function getPredictionById(id: number): Promise<PredictionResponse> {
  return requestJson<PredictionResponse>(`/api/v1/predictions/${id}`);
}
