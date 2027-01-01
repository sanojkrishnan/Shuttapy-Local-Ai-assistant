import { api } from "../Utils/APIClient";
const path = "/api/memories";
export const memoryService = {
  // The API returns a continuation flag instead of a total. Count the same
  // records we display, requesting each page once at the largest allowed size.
  async list(signal) {
    const items = [];
    let page = 1;
    const limit = 100;
    while (true) {
      const { data } = await api.get(path, { params: { page, limit }, signal });
      items.push(...data.items);
      if (!data.more) return { items, enabled: data.enabled };
      page++;
    }
  },
  create: (note) => api.post(path, note),
  update: (id, changes) => api.patch(path + "/" + id, changes),
  remove: (id) => api.delete(path + "/" + id),
  setEnabled: (enabled) => api.patch(path + "/settings", { enabled }),
};
