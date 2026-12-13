import api from "@/lib/axios";

export const analyticsService = {
  async getDashboard() {
    const res = await api.get("/analytics/dashboard");
    return res.data.data;
  },
  async getReports(months = 6) {
    const res = await api.get("/analytics/reports", { params: { months } });
    return res.data.data;
  },
};
