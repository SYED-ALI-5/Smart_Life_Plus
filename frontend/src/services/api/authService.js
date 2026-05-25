import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export const authService = {
  login: async (email, password) => {
    const payload = await apiClient.post(API_ENDPOINTS.auth.login, { email, password });
    return {
      user: payload.user,
      token: payload.token,
      message: payload.message ?? "Login successful",
    };
  },

  register: async (userData) => {
    const payload = await apiClient.post(API_ENDPOINTS.auth.register, userData);
    return {
      user: payload.user,
      token: payload.token,
      message: payload.message ?? "Registration successful",
    };
  },

  getProfile: async () => {
    const payload = await apiClient.get(API_ENDPOINTS.auth.profile);
    return payload.user ?? payload;
  },

  updateProfile: async (userId, data) => {
    const payload = await apiClient.put(API_ENDPOINTS.auth.updateProfile, { user_id: userId, ...data });
    return {
      user: payload.user,
      message: payload.message ?? "Profile updated successfully",
    };
  },

  logout: async () => {
    try {
      await apiClient.post(API_ENDPOINTS.auth.logout);
    } finally {
      localStorage.removeItem("token");
    }
  },
};
