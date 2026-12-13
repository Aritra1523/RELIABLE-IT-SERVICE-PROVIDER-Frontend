import api from "@/lib/axios";

export const projectService = {
  async list(params = {}) {
    const res = await api.get("/projects", { params });
    return { projects: res.data.data.projects, meta: res.data.meta };
  },
  async getById(id) {
    const res = await api.get(`/projects/${id}`);
    return res.data.data.project;
  },
  async create(payload) {
    const res = await api.post("/projects", payload);
    return res.data.data.project;
  },
  async update(id, payload) {
    const res = await api.patch(`/projects/${id}`, payload);
    return res.data.data.project;
  },
  async remove(id) {
    await api.delete(`/projects/${id}`);
  },
  async createMilestone(projectId, payload) {
    const res = await api.post(`/projects/${projectId}/milestones`, payload);
    return res.data.data;
  },
  async updateMilestone(projectId, milestoneId, payload) {
    const res = await api.patch(`/projects/${projectId}/milestones/${milestoneId}`, payload);
    return res.data.data;
  },
  async deleteMilestone(projectId, milestoneId) {
    const res = await api.delete(`/projects/${projectId}/milestones/${milestoneId}`);
    return res.data.data;
  },
};
