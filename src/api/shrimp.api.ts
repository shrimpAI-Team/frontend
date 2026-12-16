import { api } from "../lib/api";

export interface SizeMetrics {
  pixelLength?: number;
  estimatedLengthCm: string;
  estimatedWeightGram: string;
  sizeCategory: string;
  countPerKgEstimate?: string;
}

export interface ColorAnalysis {
  bodyPolygon?: number[][];
  method?: string;
  assessed?: boolean;
  status?: string;
  dominantHex?: string;
  dominantColor: string;
  shellTransparency: string;
  glossiness?: string;
  description: string;
}

export interface UniformityMetrics {
  shrimpCount: number;
  uniformityRate: string;
  rating: string;
  note?: string;
}

export interface AbnormalityMetrics {
  assessed?: boolean;
  abnormalDetected: boolean;
  healthSummary: string;
  alerts: string[];
  details: string[];
  whiteSpotsDetected?: boolean;
  blackGillsDetected?: boolean;
  muscleOpacityDetected?: boolean;
  milkyDiseaseDetected?: boolean;
}

export interface AngleInstruction {
  title: string;
  desc: string;
  icon: string;
}

export interface AngleGuidance {
  needsReshoot: boolean;
  confidence: number;
  threshold: number;
  warning: string;
  instructions: AngleInstruction[];
}

export interface ShrimpAnalysisResponse {
  speciesId?: string;
  imageContentStatus?: 'shrimp' | 'no_shrimp' | 'uncertain' | 'unverified';
  identificationStatus?: 'identified' | 'uncertain' | 'no_shrimp';
  candidateSpecies?: string;
  classificationThreshold?: number;
  id?: string;
  imageUrl?: string;
  originalName?: string;
  healthStatus?: string;
  success: boolean;
  species: string;
  scientificName: string;
  confidence: number;
  sizeEstimate?: string;
  commercialGrade?: string;
  description?: string;
  abnormalDetected?: boolean;
  alerts?: string[];
  modelStatus?: string;
  processingTime?: string;
  imageDimensions?: string;
  analyzedAt: string;

  sizeMetrics?: SizeMetrics;
  colorAnalysis?: ColorAnalysis;
  uniformity?: UniformityMetrics;
  abnormalities?: AbnormalityMetrics;
  angleGuidance?: AngleGuidance;
}

export interface ShrimpDetection {
  speciesId: string;
  species: string;
  box: [number, number, number, number];
}

export interface ShrimpGroupResult {
  id?: string;
  detections: ShrimpDetection[];
  unidentifiedCount: number;
  unidentifiedBoxes?: ShrimpDetection["box"][];
}

type ShrimpAutoResult =
  | { mode: "single"; result: ShrimpAnalysisResponse }
  | { mode: "group"; result: ShrimpGroupResult };

export interface SupportedSpecies {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  typicalSize: string;
}

export interface ShrimpHistoryItem {
  id: string;
  userId: string;
  imageUrl: string;
  originalName?: string;
  species: string;
  scientificName: string;
  confidence: number;
  healthStatus?: string;
  sizeEstimate?: string;
  commercialGrade?: string;
  description?: string;
  abnormalDetected: boolean;
  alerts: string[];
  modelStatus?: string;
  processingTime?: string;
  imageDimensions?: string;
  sizeMetrics?: SizeMetrics;
  colorAnalysis?: ColorAnalysis;
  uniformity?: UniformityMetrics;
  abnormalities?: AbnormalityMetrics;
  groupResult?: ShrimpGroupResult | null;
  createdAt: string;
  updatedAt: string;
}

export interface ShrimpHistoryStats {
  totalCount: number;
  healthyCount: number;
  warningCount: number;
  avgConfidence: number;
  speciesBreakdown: Record<string, number>;
}

export interface ShrimpHistoryFilter {
  page?: number;
  limit?: number;
  species?: string;
  status?: string;
  search?: string;
}

export interface ShrimpHistoryResponse {
  items: ShrimpHistoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: ShrimpHistoryStats;
}

export const shrimpApi = {
  analyze: async (
    file: File | Blob,
    filename = "shrimp.jpg",
    signal?: AbortSignal,
  ): Promise<ShrimpAnalysisResponse> => {
    const formData = new FormData();
    formData.append("file", file, filename);

    const response = await api.post<ShrimpAnalysisResponse>(
      "/shrimp-analysis/analyze",
      formData,
      {
        signal,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data;
  },

  analyzeAuto: async (file: Blob, filename: string, signal: AbortSignal): Promise<ShrimpAutoResult> => {
    const formData = new FormData();
    formData.append("file", file, filename);
    const { data } = await api.post<ShrimpAutoResult>("/shrimp-analysis/analyze", formData, {
      params: { mode: "auto" },
      signal,
    });
    if (data?.mode !== "single" && data?.mode !== "group") {
      throw new Error("Máy chủ chưa hỗ trợ tự động phân tích ảnh tôm.");
    }
    return data;
  },

  getSupportedSpecies: async (): Promise<SupportedSpecies[]> => {
    const response = await api.get<SupportedSpecies[]>("/shrimp-analysis/species");
    return response.data;
  },

  getHistory: async (filter: ShrimpHistoryFilter = {}): Promise<ShrimpHistoryResponse> => {
    const params = new URLSearchParams();
    if (filter.page) params.append("page", String(filter.page));
    if (filter.limit) params.append("limit", String(filter.limit));
    if (filter.species && filter.species !== "all") params.append("species", filter.species);
    if (filter.status && filter.status !== "all") params.append("status", filter.status);
    if (filter.search) params.append("search", filter.search);

    const response = await api.get<ShrimpHistoryResponse>(
      `/shrimp-analysis/history?${params.toString()}`
    );
    return response.data;
  },

  getHistoryById: async (id: string): Promise<ShrimpHistoryItem> => {
    const response = await api.get<ShrimpHistoryItem>(`/shrimp-analysis/history/${id}`);
    return response.data;
  },

  deleteHistory: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete<{ success: boolean; message: string }>(
      `/shrimp-analysis/history/${id}`
    );
    return response.data;
  },

  clearAllHistory: async (): Promise<{ success: boolean; count: number; message: string }> => {
    const response = await api.delete<{ success: boolean; count: number; message: string }>(
      "/shrimp-analysis/history"
    );
    return response.data;
  },
};
