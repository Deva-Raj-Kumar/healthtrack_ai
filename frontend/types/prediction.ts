export interface SymptomItem {
  id: number;
  name: string;
  display_name: string;
  description: string | null;
  is_active: boolean;
  created_at?: string | null;
}

export interface SymptomListResponse {
  total: number;
  symptoms: SymptomItem[];
}

export interface PredictedCondition {
  condition: string;
  confidence_score: number;
  confidence_percentage: number;
  rank: number;
}

export interface PredictionRequest {
  symptoms: string[];
  user_id?: number | null;
  save?: boolean;
}

export interface PredictionResponse {
  id: number | null;
  user_id: number | null;
  saved: boolean;
  symptoms: string[];
  predicted_conditions: PredictedCondition[];
  model_name: string;
  model_version: string;
  disclaimer: string;
  created_at: string;
}

export interface PredictionHistoryResponse {
  total: number;
  limit: number;
  offset: number;
  items: PredictionResponse[];
}

export interface HealthResponse {
  status: string;
  app_name: string;
  app_version: string;
  database_connected: boolean;
  model_loaded: boolean;
  model_name: string;
  model_version: string;
  timestamp: string;
}
