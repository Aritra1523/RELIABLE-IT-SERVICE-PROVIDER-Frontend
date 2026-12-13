import api from "@/lib/axios";

export const teamService = {
  async list(params = {}) {
    const res = await api.get("/team", { params });
    return res.data.data.members;
  },
  async create(payload) {
    const res = await api.post("/team", payload);
    return res.data.data.member;
  },
  async update(id, payload) {
    const res = await api.patch(`/team/${id}`, payload);
    return res.data.data.member;
  },
  async toggleStatus(id) {
    const res = await api.patch(`/team/${id}/toggle-status`);
    return res.data.data.member;
  },
};
