import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export const healthService = {
  addHealthData: async (healthData) => {
    const payload = await apiClient.post(API_ENDPOINTS.health.add, healthData);
    return payload.data ?? payload;
  },

  getHealthHistory: async (userId) => {
    const payload = await apiClient.get(API_ENDPOINTS.health.history, {
      params: { user_id: userId },
    });
    return payload.data ?? [];
  },

  getDashboardData: async (userId) => {
    const payload = await apiClient.get(API_ENDPOINTS.dashboard.data, {
      params: { user_id: userId },
    });
    return {
      health: payload.health ?? [],
      predictions: payload.predictions ?? [],
    };
  },
};
