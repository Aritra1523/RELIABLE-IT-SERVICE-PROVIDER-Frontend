import api from "@/lib/axios";

export const portalService = {
  async getOverview() {
    const res = await api.get("/portal/overview");
    return res.data.data;
  },
  async submitTicket(payload) {
    const res = await api.post("/portal/tickets", payload);
    return res.data.data.ticket;
  },
};
