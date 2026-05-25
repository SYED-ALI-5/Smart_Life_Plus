export const API_BASE_PATH = "/api";

export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    profile: "/auth/profile",
    updateProfile: "/auth/profile",
    logout: "/auth/logout",
  },
  health: {
    add: "/health/add",
    history: "/health/history",
  },
  prediction: {
    forecast: "/predictions/forecast",
    generate: "/predict/generate",
  },
  chatbot: {
    message: "/chatbot/message",
  },
  dashboard: {
    data: "/dashboard/data",
  },
};
