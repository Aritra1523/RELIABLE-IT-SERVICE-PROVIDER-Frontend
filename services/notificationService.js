import api from "@/lib/axios";

export const notificationService = {
  async list() {
    const res = await api.get("/notifications");
    return res.data.data;
  },
  async markRead(id) {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data.data.notification;
  },
  async markAllRead() {
    await api.patch("/notifications/read-all");
  },
};
