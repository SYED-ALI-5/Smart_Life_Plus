import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export const predictionService = {
  generatePrediction: async ({ userId, metricType = "steps", clearOldPredictions = true }) => {
    const payload = await apiClient.post(API_ENDPOINTS.prediction.generate, {
      user_id: userId,
      metric_type: metricType,
      clear_old_predictions: clearOldPredictions,
    });

    return {
      message: payload.message ?? "Prediction generated",
      metricType: payload.metric_type ?? metricType,
      predictions: payload.predictions ?? [],
      recordsUsed: payload.records_used ?? 0,
    };
  },

  forecastMetric: async ({ userId, metricType }) => {
    const payload = await apiClient.get(API_ENDPOINTS.prediction.forecast, {
      params: {
        user_id: userId,
        metric: metricType,
      },
    });

    return {
      metricType: payload.metric_type ?? metricType,
      predictions: payload.predictions ?? [],
      recordsUsed: payload.records_used ?? 0,
    };
  },
};
