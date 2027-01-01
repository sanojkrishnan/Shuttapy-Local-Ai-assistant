import { CHAT_CONFIG } from "../config/app";
import { api } from "../Utils/APIClient";
const root = "/api/conversations";
const body = (response) => response.data;
export const conversationService = {
  list: (params, signal) => api.get(root, { params, signal }).then(body),
  get: (id, signal) => api.get(root + "/" + id, { signal }).then(body),
  create: (mode) =>
    api.post(root, { mode, creationKey: crypto.randomUUID() }).then(body),
  patch: (id, data) => api.patch(root + "/" + id, data).then(body),
models:()=>api.get("/api/local-models").then(body),deleteMessage:id=>api.delete("/api/messages/"+id),remove: (id) => api.delete(root + "/" + id),
  history: (id, page, signal) =>
    api
      .get(root + "/" + id + "/messages", {
        signal,
        params: { page, limit: CHAT_CONFIG.pageSize },
      })
      .then(body),
  generate: (data, onChunk, signal, onActivity) =>
    api.stream("/api/chat/fetch", data, onChunk, { signal, onActivity }),
};
