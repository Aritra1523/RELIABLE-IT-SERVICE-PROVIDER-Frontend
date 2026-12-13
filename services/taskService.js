import api from "@/lib/axios";

export const taskService = {
  async list(params = {}) {
    const res = await api.get("/tasks", { params });
    return { tasks: res.data.data.tasks, meta: res.data.meta };
  },
  async create(payload) {
    const res = await api.post("/tasks", payload);
    return res.data.data.task;
  },
  async update(id, payload) {
    const res = await api.patch(`/tasks/${id}`, payload);
    return res.data.data.task;
  },
  async updateStatus(id, status) {
    const res = await api.patch(`/tasks/${id}/status`, { status });
    return res.data.data.task;
  },
  async remove(id) {
    await api.delete(`/tasks/${id}`);
  },
  async listComments(taskId) {
    const res = await api.get(`/tasks/${taskId}/comments`);
    return res.data.data.comments;
  },
  async addComment(taskId, content) {
    const res = await api.post(`/tasks/${taskId}/comments`, { content });
    return res.data.data.comment;
  },
};
