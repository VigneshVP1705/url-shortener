
import { api } from "./api";



export interface Url {
  id: string;
  original_url: string;
  short_code: string;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
}

export interface GetUrlsResponse {
  message?: string;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  data: ShortUrl[];
}


export interface UrlAnalytics {
  shortCode: string;
  totalClicks: number;
  lastClickedAt: string | null;
}

export interface UrlClick {
  clickedAt: string;
}

export interface UrlClickHistoryResponse {
  message: string;
  data: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    clicks: UrlClick[];
  };
}


export interface DailyClickAnalytics {
  date: string;
  totalClicks: number;
}

export interface DailyAnalytics {
  shortCode: string;
  days: number;
  clicks: DailyClickAnalytics[];
}


export type ShortUrl = Url

export const getUrls = async (
  page = 1,
  limit = 10
): Promise<GetUrlsResponse> => {
  const response = await api.get<GetUrlsResponse>(
    `/api/urls?page=${page}&limit=${limit}`
  );

  return response.data;
};

export interface CreateUrlRequest {
  originalUrl: string;
  expiresAt?: string;
}

export interface CreateUrlResponse {
  message: string;
  data: ShortUrl;
}

export const createUrl = async (
  urlData: CreateUrlRequest
): Promise<CreateUrlResponse> => {
  const response = await api.post<CreateUrlResponse>(
    "/api/urls",
    urlData
  );

  return response.data;
};

export const deactivateUrl = async (
  shortCode: string
): Promise<void> => {
  await api.patch(`/api/urls/${shortCode}/deactivate`);
};


export const getUrlAnalytics = async (
  shortCode: string
): Promise<UrlAnalytics> => {
  const response = await api.get<{
    message: string;
    data: UrlAnalytics;
  }>(`/api/urls/${shortCode}/analytics`);

  return response.data.data;
};

export const getUrlClickHistory = async (
  shortCode: string,
  page = 1,
  limit = 10
): Promise<UrlClickHistoryResponse["data"]> => {
  const response = await api.get<UrlClickHistoryResponse>(
    `/api/urls/${shortCode}/analytics/history?page=${page}&limit=${limit}`
  );

  return response.data.data;
};


export const getDailyUrlAnalytics = async (
  shortCode: string,
  days: number = 7
): Promise<DailyAnalytics> => {
  const response = await api.get<{
    message: string;
    data: DailyAnalytics;
  }>(
    `/api/urls/${shortCode}/analytics/daily?days=${days}`
  );

  return response.data.data;
};
