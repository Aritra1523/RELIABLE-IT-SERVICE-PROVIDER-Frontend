import api from "@/lib/axios";

export const leadService = {
  async submitPublicEnquiry(payload) {
    const res = await api.post("/leads/public", payload);
    return res.data.data.lead;
  },
  async list(params = {}) {
    const res = await api.get("/leads", { params });
    return { leads: res.data.data.leads, meta: res.data.meta };
  },
  async create(payload) {
    const res = await api.post("/leads", payload);
    return res.data.data.lead;
  },
  async update(id, payload) {
    const res = await api.patch(`/leads/${id}`, payload);
    return res.data.data.lead;
  },
  async addNote(id, text) {
    const res = await api.post(`/leads/${id}/notes`, { text });
    return res.data.data.lead;
  },
  async remove(id) {
    await api.delete(`/leads/${id}`);
  },
  async convert(id, options) {
    const res = await api.post(`/leads/${id}/convert`, options);
    return res.data.data;
  },
};
