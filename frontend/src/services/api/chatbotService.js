import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export const chatbotService = {
  sendMessage: async ({ userId, message }) => {
    const payload = await apiClient.post(API_ENDPOINTS.chatbot.message, {
      user_id: userId,
      message,
    });

    return {
      response: payload.response ?? "",
      type: payload.type ?? "normal",
      status: payload.status ?? null,
      missingFields: payload.missing_fields ?? [],
      collectedData: payload.collected_data ?? null,
      savedData: payload.saved_data ?? null,
      prediction: payload.prediction ?? null,
    };
  },
};
