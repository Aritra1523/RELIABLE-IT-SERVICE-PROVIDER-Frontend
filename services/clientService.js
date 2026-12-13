import api from "@/lib/axios";

export const clientService = {
  async list(params = {}) {
    const res = await api.get("/clients", { params });
    return { clients: res.data.data.clients, meta: res.data.meta };
  },
  async getById(id) {
    const res = await api.get(`/clients/${id}`);
    return res.data.data.client;
  },
  async create(payload) {
    const res = await api.post("/clients", payload);
    return res.data.data.client;
  },
  async update(id, payload) {
    const res = await api.patch(`/clients/${id}`, payload);
    return res.data.data.client;
  },
  async remove(id) {
    await api.delete(`/clients/${id}`);
  },
};
