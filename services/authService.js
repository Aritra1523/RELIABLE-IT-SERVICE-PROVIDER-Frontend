import api from "@/lib/axios";

export const authService = {
  async login(credentials) {
    const res = await api.post("/auth/login", credentials);
    return res.data.data.user;
  },
  async logout() {
    await api.post("/auth/logout");
  },
  async getMe() {
    const res = await api.get("/auth/me");
    return res.data.data.user;
  },
  async updateProfile(payload) {
    const res = await api.patch("/auth/profile", payload);
    return res.data.data.user;
  },
  async changePassword(payload) {
    const res = await api.patch("/auth/change-password", payload);
    return res.data;
  },
  async forgotPassword(email) {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },
};
